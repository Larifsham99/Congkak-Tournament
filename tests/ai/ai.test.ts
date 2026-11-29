import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { chooseFor, chooseMove } from '../../src/ai/choose';
import { BASE_WEIGHTS } from '../../src/ai/evaluate';
import { AI_PROFILES, type AiProfile, type CharacterId } from '../../src/ai/personalities';
import { search } from '../../src/ai/search';
import {
  applyMove,
  applySimultaneous,
  createGame,
  type GameState,
  legalMoves,
  QUICK_RULES,
  simulLegalMoves,
} from '../../src/engine';
import { seededRng } from '../../src/services/rng';
import { stateWith } from '../engine/helpers';

const strict: AiProfile = {
  ...AI_PROFILES.intan,
  mistakeRate: 0,
  mercyMistakeRate: 0,
  variety: 0,
};

/** Keadaan pertengahan permainan rawak. */
function randomState(seed: number, plies: number): GameState {
  const rng = seededRng(seed);
  let s = createGame({ ...QUICK_RULES, simultaneousStart: false });
  for (let k = 0; k < plies && s.phase === 'playing'; k++) {
    const m = legalMoves(s);
    s = applyMove(s, m[Math.floor(rng() * m.length)], { events: false }).state;
  }
  return s;
}

describe('carian AI', () => {
  it('memilih tembakan besar', () => {
    // Lubang 6 (9 buah) berakhir di lubang 0 selepas lepasi rumah → tembak lubang 14.
    const s = stateWith({ 6: 9, 14: 20, 2: 1, 10: 3 });
    const r = search(s, { maxDepth: 2, weights: BASE_WEIGHTS });
    expect(r.scores[0].move).toBe(6);
  });

  it('mengambil giliran tambahan apabila tersedia', () => {
    // Satu buah di lubang 6 → terus ke rumah (giliran tambahan).
    const s = stateWith({ 6: 1, 5: 3, 8: 1, 7: 50, 15: 43 }, { config: QUICK_RULES });
    const d = chooseMove(s, strict, seededRng(1));
    const after = applyMove(s, d.move).state;
    expect(d.move).toBe(6);
    expect(after.current).toBe(0);
  });

  it('tidak mengubah keadaan input', () => {
    const s = randomState(3, 6);
    const before = JSON.stringify(s);
    search(s, { maxDepth: 4, weights: BASE_WEIGHTS });
    expect(JSON.stringify(s)).toBe(before);
  });

  it('menghormati had nod & masa', () => {
    const s = createGame({ ...QUICK_RULES, simultaneousStart: false });
    const r = search(s, { maxDepth: 30, nodeLimit: 2_000, weights: BASE_WEIGHTS });
    expect(r.nodes).toBeLessThanOrEqual(2_001);
    const t = search(s, { maxDepth: 30, timeMs: 50, weights: BASE_WEIGHTS });
    expect(t.ms).toBeLessThan(400);
    expect(t.scores.length).toBe(7);
  });
});

describe('personaliti & silap munasabah', () => {
  it('semua karakter sentiasa memilih langkah sah', () => {
    const ids = Object.keys(AI_PROFILES) as CharacterId[];
    fc.assert(
      fc.property(fc.nat(10_000), fc.nat(30), fc.constantFrom(...ids), (seed, plies, id) => {
        const s = randomState(seed, plies);
        if (s.phase !== 'playing') return;
        const d = chooseMove(s, AI_PROFILES[id], seededRng(seed), { nodeLimit: 3_000 });
        expect(legalMoves(s)).toContain(d.move);
      }),
      { numRuns: 60 },
    );
  });

  it('silap tidak pernah melebihi maxMistakeLoss', () => {
    const always: AiProfile = { ...strict, mistakeRate: 1, mercyMistakeRate: 1, maxMistakeLoss: 3 };
    for (let seed = 0; seed < 25; seed++) {
      const s = randomState(seed, 5);
      if (s.phase !== 'playing') continue;
      const d = chooseMove(s, always, seededRng(seed), { nodeLimit: 3_000 });
      const chosen = d.scores.find((x) => x.move === d.move);
      expect(d.scores[0].score - (chosen?.score ?? 0)).toBeLessThanOrEqual(3);
    }
  });

  it('boleh diulang dengan benih yang sama', () => {
    const s = randomState(9, 4);
    const a = chooseMove(s, AI_PROFILES.alia, seededRng(42), { nodeLimit: 5_000 });
    const b = chooseMove(s, AI_PROFILES.alia, seededRng(42), { nodeLimit: 5_000 });
    expect(a.move).toBe(b.move);
  });

  it('kekuatan meningkat mengikut tahap (setiap karakter ada kadar silap > 0)', () => {
    const order: CharacterId[] = ['nurul', 'raudhah', 'siti', 'qayyum', 'alia', 'intan'];
    for (let i = 1; i < order.length; i++) {
      const prev = AI_PROFILES[order[i - 1]];
      const cur = AI_PROFILES[order[i]];
      expect(cur.maxDepth).toBeGreaterThanOrEqual(prev.maxDepth);
      expect(cur.mistakeRate).toBeLessThan(prev.mistakeRate);
      expect(cur.mistakeRate).toBeGreaterThan(0);
    }
  });
});

describe('AI dalam fasa mula serentak', () => {
  it('kedua-dua pemain AI memilih langkah sah & fasa diteruskan', () => {
    let s = createGame(QUICK_RULES);
    const rng = seededRng(5);
    let guard = 0;
    while (s.phase === 'simultaneous' && guard++ < 50) {
      const choices: Partial<Record<0 | 1, number>> = {};
      for (const p of [0, 1] as const) {
        const legal = simulLegalMoves(s, p);
        if (legal.length === 0) continue;
        const d = chooseFor(s, p, AI_PROFILES.siti, rng, { nodeLimit: 2_000 });
        expect(legal).toContain(d.move);
        choices[p] = d.move;
      }
      s = applySimultaneous(s, choices).state;
    }
    expect(s.phase).not.toBe('simultaneous');
  });

  it('menolak permintaan apabila bukan giliran pemain', () => {
    const s = createGame({ ...QUICK_RULES, simultaneousStart: false });
    expect(() => chooseFor(s, 1, AI_PROFILES.nurul, seededRng(1))).toThrow();
  });
});
