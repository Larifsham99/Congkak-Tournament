/**
 * MULA SERENTAK (pusingan 1, tradisional).
 *
 * Kedua-dua pemain memilih lubang pada masa yang sama, kemudian buah diagih serentak:
 * setiap detik (tick), setiap genggaman yang aktif menjatuhkan satu buah. Susunan dalam
 * satu detik bergilir (P0 dahulu pada detik genap, P1 dahulu pada detik ganjil) supaya adil.
 * Setiap pemain mengikut peraturan biasa (main bersambung, tembak, mati) secara berasingan.
 * Apabila buah terakhir seorang pemain jatuh di rumahnya sendiri, semua agihan berhenti
 * seketika sehingga pemain itu memilih lubang baharu.
 * Apabila kedua-duanya mati, pemain yang mati DAHULU mendapat giliran biasa pertama.
 * Mati pada detik yang sama → pemain dengan buah rumah lebih sedikit; masih sama → firstPlayer.
 */
import { houseOf, opposite, ownerOf, type Player } from './board';
import type { GameEvent, TurnEndReason } from './events';
import {
  cloneState,
  endRound,
  type GameState,
  holesWithSeeds,
  MAX_SOW_STEPS,
  type MoveOptions,
  nextPos,
  seedsOnSide,
} from './rules';

export type SimulChoices = Partial<Record<Player, number>>;

export interface SimulResult {
  state: GameState;
  events: GameEvent[];
  /** Pemain yang perlu memilih lubang sebelum agihan diteruskan (kosong jika fasa tamat). */
  pending: Player[];
}

/** Pemain yang perlu memilih lubang sekarang dalam fasa serentak. */
export function simulPending(s: GameState): Player[] {
  if (s.phase !== 'simultaneous' || !s.simul) return [];
  return ([0, 1] as const).filter((p) => s.simul?.status[p] === 'choose');
}

/** Lubang sah untuk pemain p dalam fasa serentak. */
export function simulLegalMoves(s: GameState, p: Player): number[] {
  return simulPending(s).includes(p) ? holesWithSeeds(s, p) : [];
}

/**
 * Berikan pilihan untuk SEMUA pemain yang sedang menunggu, kemudian jalankan agihan serentak
 * sehingga ada pemain perlu memilih lagi atau kedua-duanya mati.
 */
export function applySimultaneous(
  input: GameState,
  choices: SimulChoices,
  opts: MoveOptions = {},
): SimulResult {
  if (input.phase !== 'simultaneous' || !input.simul) throw new Error('Bukan fasa mula serentak');
  const pendingBefore = simulPending(input);
  for (const p of pendingBefore) {
    const hole = choices[p];
    if (hole === undefined) throw new Error(`Pemain ${p} belum memilih lubang`);
    if (!simulLegalMoves(input, p).includes(hole))
      throw new Error(`Langkah tidak sah: lubang ${hole}`);
  }
  for (const key of Object.keys(choices)) {
    if (!pendingBefore.includes(Number(key) as Player))
      throw new Error(`Pemain ${key} tidak perlu memilih sekarang`);
  }

  const s = cloneState(input);
  const sim = s.simul as NonNullable<GameState['simul']>;
  const record = opts.events !== false;
  const events: GameEvent[] = [];
  const emit = (e: GameEvent) => {
    if (record) events.push(e);
  };
  const n = s.config.holesPerSide;
  const board = s.board;

  const kill = (p: Player, reason: TurnEndReason) => {
    sim.status[p] = 'dead';
    sim.deadAt[p] = sim.tick;
    emit({ type: 'simDead', player: p, reason });
  };

  for (const p of pendingBefore) {
    const hole = choices[p] as number;
    sim.hands[p] = board[hole];
    board[hole] = 0;
    sim.pos[p] = hole;
    sim.passedHouse[p] = false;
    sim.status[p] = 'sowing';
    s.moveNumber++;
    emit({ type: 'pickup', pos: hole, count: sim.hands[p], relay: false, player: p });
  }

  let steps = 0;
  /** Selesaikan buah terakhir pemain p di kedudukannya. */
  const land = (p: Player) => {
    const pos = sim.pos[p];
    if (pos === houseOf(p, n)) {
      if (seedsOnSide(s, p) > 0) sim.status[p] = 'choose';
      else kill(p, 'noSeeds');
    } else if (board[pos] > 1 && s.config.relaySowing) {
      if (steps >= MAX_SOW_STEPS) return kill(p, 'stepLimit');
      sim.hands[p] = board[pos];
      board[pos] = 0;
      emit({ type: 'pickup', pos, count: sim.hands[p], relay: true, player: p });
    } else if (board[pos] > 1) {
      kill(p, 'filledNoRelay');
    } else if (ownerOf(pos, n) === p) {
      const opp = opposite(pos, n);
      if ((!s.config.captureRequiresLap || sim.passedHouse[p]) && board[opp] > 0) {
        const count = board[opp] + board[pos];
        board[opp] = 0;
        board[pos] = 0;
        board[houseOf(p, n)] += count;
        emit({ type: 'capture', player: p, from: pos, target: opp, count });
        kill(p, 'capture');
      } else kill(p, 'emptyOwn');
    } else kill(p, 'emptyOpponent');
  };

  /** Pemain yang menunggu pilihan tetapi lubangnya sudah kosong (dikosongkan lawan) → mati. */
  const dropStuck = () => {
    for (const p of [0, 1] as const)
      if (sim.status[p] === 'choose' && seedsOnSide(s, p) === 0) kill(p, 'noSeeds');
  };

  while (sim.status.includes('sowing') && !sim.status.includes('choose')) {
    const order: Player[] = sim.tick % 2 === 0 ? [0, 1] : [1, 0];
    for (const p of order) {
      if (sim.status[p] !== 'sowing') continue;
      const pos = nextPos(s, sim.pos[p], p);
      sim.pos[p] = pos;
      board[pos]++;
      sim.hands[p]--;
      steps++;
      if (pos === houseOf(p, n)) sim.passedHouse[p] = true;
      emit({ type: 'sow', pos, player: p });
      if (sim.hands[p] === 0) land(p);
    }
    sim.tick++;
    dropStuck();
    if (steps >= MAX_SOW_STEPS) {
      for (const p of [0, 1] as const) {
        if (sim.status[p] === 'sowing') {
          // Pulangkan buah dalam genggaman ke kedudukan semasa (jumlah buah kekal).
          board[sim.pos[p]] += sim.hands[p];
          sim.hands[p] = 0;
          kill(p, 'stepLimit');
        }
      }
    }
  }
  dropStuck();

  const pending = simulPending(s);
  if (pending.length > 0) {
    emit({ type: 'simChoose', players: pending });
    return { state: s, events, pending };
  }

  // Kedua-duanya mati → tamat fasa serentak.
  const [d0, d1] = sim.deadAt;
  let starter: Player;
  if (d0 !== d1) starter = d0 < d1 ? 0 : 1;
  else {
    const h0 = board[houseOf(0, n)];
    const h1 = board[houseOf(1, n)];
    starter = h0 === h1 ? s.config.firstPlayer : h0 < h1 ? 0 : 1;
  }
  s.simul = null;
  s.phase = 'playing';
  s.current = starter;
  s.roundStarter = starter;
  emit({ type: 'simEnd', starter });
  if (seedsOnSide(s, starter) === 0) endRound(s, emit);
  return { state: s, events, pending: [] };
}
