import { firstHoleOf, houseOf, opposite, other, type Player } from '../engine/board';
import type { GameState } from '../engine/rules';

/** Pemberat penilaian papan. Setiap karakter AI mempunyai gabungan sendiri. */
export interface EvalWeights {
  /** Beza buah dalam rumah (asas). */
  house: number;
  /** Beza buah di lubang sendiri (berpotensi menjadi milik sendiri). */
  side: number;
  /** Lubang yang tepat sampai ke rumah sendiri (peluang giliran tambahan). */
  extra: number;
  /** Buah lawan yang terdedah kepada tembakan kita. */
  attack: number;
  /** Buah kita yang terdedah kepada tembakan lawan. */
  defend: number;
  /** Bilangan langkah sah (fleksibiliti). */
  mobility: number;
}

export const BASE_WEIGHTS: Readonly<EvalWeights> = Object.freeze({
  house: 1,
  side: 0.3,
  extra: 0.6,
  attack: 0.05,
  defend: 0.1,
  mobility: 0.05,
});

export const WIN_SCORE = 10_000;

interface SideInfo {
  side: number;
  extra: number;
  /** Jumlah buah lawan bertentangan dengan lubang kosong pemain ini. */
  exposure: number;
  mobility: number;
}

function sideInfo(s: GameState, p: Player): SideInfo {
  const n = s.config.holesPerSide;
  const start = firstHoleOf(p, n);
  const info: SideInfo = { side: 0, extra: 0, exposure: 0, mobility: 0 };
  for (let k = 0; k < n; k++) {
    const i = start + k;
    if (s.burnt[i]) continue;
    const v = s.board[i];
    if (v === 0) {
      const opp = opposite(i, n);
      if (!s.burnt[opp]) info.exposure += s.board[opp];
      continue;
    }
    info.side += v;
    info.mobility++;
    if (v === n - k) info.extra++;
  }
  return info;
}

/** Skor papan dari sudut pandangan pemain `me` (lebih tinggi = lebih baik). */
export function evaluate(s: GameState, me: Player, w: EvalWeights): number {
  const n = s.config.holesPerSide;
  const opp = other(me);
  const houseDiff = s.board[houseOf(me, n)] - s.board[houseOf(opp, n)];

  if (s.phase === 'gameOver') {
    if (s.winner === 'draw') return 0;
    // Menang lebih awal / dengan beza lebih besar diutamakan.
    return (s.winner === me ? WIN_SCORE : -WIN_SCORE) + houseDiff;
  }
  if (s.phase === 'roundOver') return houseDiff * w.house;

  const a = sideInfo(s, me);
  const b = sideInfo(s, opp);
  return (
    houseDiff * w.house +
    (a.side - b.side) * w.side +
    (a.extra - b.extra) * w.extra +
    a.exposure * w.attack -
    b.exposure * w.defend +
    (a.mobility - b.mobility) * w.mobility
  );
}
