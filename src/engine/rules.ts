/**
 * ENJIN PERATURAN CONGKAK — sumber tunggal kebenaran untuk semua mod.
 * Fungsi awam tidak mengubah keadaan input (tulen); setiap langkah memulangkan keadaan baharu.
 * Peraturan didokumentasikan dalam docs/RULES.md.
 */
import { boardSize, holesOf, houseOf, opposite, other, ownerOf, type Player } from './board';
import { type RulesConfig, TRADITIONAL_RULES, validateConfig } from './config';
import type { GameEvent, TurnEndReason } from './events';

export type Phase = 'simultaneous' | 'playing' | 'roundOver' | 'gameOver';

export type SimulStatus = 'choose' | 'sowing' | 'dead';

/** Keadaan fasa mula serentak (pusingan 1). Lihat simultaneous.ts. */
export interface SimulState {
  /** Buah dalam genggaman setiap pemain. */
  hands: [number, number];
  /** Kedudukan terakhir genggaman setiap pemain. */
  pos: [number, number];
  status: [SimulStatus, SimulStatus];
  passedHouse: [boolean, boolean];
  /** Detik (tick) pemain itu "mati"; -1 jika belum. */
  deadAt: [number, number];
  tick: number;
}

export interface GameState {
  config: RulesConfig;
  /** Bilangan buah di setiap kedudukan (lihat board.ts untuk indeks). */
  board: number[];
  /** Lubang hangus (tidak boleh diisi/dilalui) untuk pusingan semasa. */
  burnt: boolean[];
  current: Player;
  round: number;
  phase: Phase;
  winner: Player | 'draw' | null;
  /** Pemain yang memulakan pusingan semasa. */
  roundStarter: Player;
  /** Pemain yang akan memulakan pusingan seterusnya (apabila phase = roundOver). */
  nextRoundStarter: Player | null;
  /** Bilangan langkah (pilihan lubang) sejak permulaan permainan. */
  moveNumber: number;
  /** Ada hanya semasa phase = 'simultaneous'. */
  simul: SimulState | null;
}

export interface MoveResult {
  state: GameState;
  events: GameEvent[];
  /** Pemain yang sama bergerak lagi (buah terakhir di rumah sendiri). */
  extraTurn: boolean;
}

export interface MoveOptions {
  /** Rekod event untuk animasi. Matikan untuk carian AI (lebih pantas). */
  events?: boolean;
}

/** Had keselamatan bilangan buah diagih dalam satu langkah. */
export const MAX_SOW_STEPS = 100_000;

export function totalSeeds(config: RulesConfig): number {
  return config.holesPerSide * config.seedsPerHole * 2;
}

export function createGame(config: RulesConfig = TRADITIONAL_RULES): GameState {
  validateConfig(config);
  const n = config.holesPerSide;
  const board = new Array<number>(boardSize(n)).fill(config.seedsPerHole);
  board[houseOf(0, n)] = 0;
  board[houseOf(1, n)] = 0;
  return {
    config: { ...config },
    board,
    burnt: new Array<boolean>(boardSize(n)).fill(false),
    current: config.firstPlayer,
    round: 1,
    phase: config.simultaneousStart ? 'simultaneous' : 'playing',
    winner: null,
    roundStarter: config.firstPlayer,
    nextRoundStarter: null,
    moveNumber: 0,
    simul: config.simultaneousStart
      ? {
          hands: [0, 0],
          pos: [0, 0],
          status: ['choose', 'choose'],
          passedHouse: [false, false],
          deadAt: [-1, -1],
          tick: 0,
        }
      : null,
  };
}

export function cloneState(s: GameState): GameState {
  return {
    ...s,
    config: { ...s.config },
    board: s.board.slice(),
    burnt: s.burnt.slice(),
    simul: s.simul && {
      hands: [...s.simul.hands],
      pos: [...s.simul.pos],
      status: [...s.simul.status],
      passedHouse: [...s.simul.passedHouse],
      deadAt: [...s.simul.deadAt],
      tick: s.simul.tick,
    },
  };
}

/** Jumlah buah di lubang-lubang milik pemain. */
export function seedsOnSide(s: GameState, p: Player): number {
  let sum = 0;
  for (const i of holesOf(p, s.config.holesPerSide)) sum += s.board[i];
  return sum;
}

export function houseSeeds(s: GameState, p: Player): number {
  return s.board[houseOf(p, s.config.holesPerSide)];
}

/** Lubang pemain p yang berisi & tidak hangus. */
export function holesWithSeeds(s: GameState, p: Player): number[] {
  return holesOf(p, s.config.holesPerSide).filter((i) => !s.burnt[i] && s.board[i] > 0);
}

/** Lubang yang sah dipilih oleh pemain semasa (fasa bermain biasa). */
export function legalMoves(s: GameState): number[] {
  if (s.phase !== 'playing') return [];
  return holesWithSeeds(s, s.current);
}

export function isLegalMove(s: GameState, hole: number): boolean {
  return legalMoves(s).includes(hole);
}

/** Kedudukan seterusnya bagi agihan pemain p: melangkau rumah lawan & lubang hangus. */
export function nextPos(s: GameState, pos: number, p: Player): number {
  const n = s.config.holesPerSide;
  const size = boardSize(n);
  const enemyHouse = houseOf(other(p), n);
  let next = pos;
  do {
    next = (next + 1) % size;
  } while (next === enemyHouse || s.burnt[next]);
  return next;
}

/**
 * Jalankan satu langkah: pemain semasa memilih `hole`.
 * Melontar ralat jika langkah tidak sah.
 */
export function applyMove(input: GameState, hole: number, opts: MoveOptions = {}): MoveResult {
  if (input.phase !== 'playing') throw new Error('Permainan tidak dalam fasa bermain');
  if (!isLegalMove(input, hole)) throw new Error(`Langkah tidak sah: lubang ${hole}`);

  const s = cloneState(input);
  const record = opts.events !== false;
  const events: GameEvent[] = [];
  const emit = (e: GameEvent) => {
    if (record) events.push(e);
  };

  const n = s.config.holesPerSide;
  const p = s.current;
  const myHouse = houseOf(p, n);
  const board = s.board;

  let pos = hole;
  let hand = board[pos];
  board[pos] = 0;
  emit({ type: 'pickup', pos, count: hand, relay: false });

  let passedHouse = false;
  let steps = 0;
  let extraTurn = false;
  let reason: TurnEndReason | null = null;
  const seen = new Set<string>();

  while (reason === null && !extraTurn) {
    while (hand > 0) {
      pos = nextPos(s, pos, p);
      board[pos]++;
      hand--;
      steps++;
      if (pos === myHouse) passedHouse = true;
      emit({ type: 'sow', pos });
    }

    if (pos === myHouse) {
      extraTurn = true;
    } else if (board[pos] > 1 && s.config.relaySowing) {
      // Main bersambung. Kesan kitaran (keadaan berulang = gelung tanpa henti).
      const key = `${pos}|${board.join(',')}`;
      if (seen.has(key)) {
        reason = 'cycle';
      } else if (steps >= MAX_SOW_STEPS) {
        reason = 'stepLimit';
      } else {
        seen.add(key);
        hand = board[pos];
        board[pos] = 0;
        emit({ type: 'pickup', pos, count: hand, relay: true });
      }
    } else if (board[pos] > 1) {
      // Tanpa main bersambung: buah terakhir di lubang berisi menamatkan giliran.
      reason = 'filledNoRelay';
    } else if (ownerOf(pos, n) === p) {
      const opp = opposite(pos, n);
      const canShoot = (!s.config.captureRequiresLap || passedHouse) && board[opp] > 0;
      if (canShoot) {
        const count = board[opp] + board[pos];
        board[opp] = 0;
        board[pos] = 0;
        board[myHouse] += count;
        emit({ type: 'capture', player: p, from: pos, target: opp, count });
        reason = 'capture';
      } else {
        reason = 'emptyOwn';
      }
    } else {
      reason = 'emptyOpponent';
    }
  }

  s.moveNumber++;
  if (extraTurn) {
    emit({ type: 'extraTurn', player: p });
  } else {
    emit({ type: 'turnEnd', player: p, reason: reason as TurnEndReason });
    s.current = other(p);
  }

  // Pusingan tamat apabila pemain yang perlu bergerak tiada buah di lubangnya.
  if (seedsOnSide(s, s.current) === 0) endRound(s, emit);

  return { state: s, events, extraTurn: extraTurn && s.phase === 'playing' };
}

function compareHouses(s: GameState): Player | 'draw' {
  const a = houseSeeds(s, 0);
  const b = houseSeeds(s, 1);
  return a === b ? 'draw' : a > b ? 0 : 1;
}

/** Tamatkan pusingan: buah yang tinggal di lubang masuk ke rumah pemiliknya. */
export function endRound(s: GameState, emit: (e: GameEvent) => void): void {
  const n = s.config.holesPerSide;
  const collected: [number, number] = [0, 0];
  for (const p of [0, 1] as const) {
    for (const i of holesOf(p, n)) {
      collected[p] += s.board[i];
      s.board[i] = 0;
    }
    s.board[houseOf(p, n)] += collected[p];
  }
  emit({
    type: 'roundEnd',
    round: s.round,
    houses: [houseSeeds(s, 0), houseSeeds(s, 1)],
    collected,
  });

  const seeds = s.config.seedsPerHole;
  const cannotFill = ([0, 1] as const).filter((p) => houseSeeds(s, p) < seeds);
  const finished = !s.config.multiRound || cannotFill.length > 0 || s.round >= s.config.maxRounds;

  if (finished) {
    s.phase = 'gameOver';
    s.winner =
      s.config.multiRound && cannotFill.length === 1 ? other(cannotFill[0]) : compareHouses(s);
    emit({ type: 'gameEnd', winner: s.winner });
    return;
  }

  s.phase = 'roundOver';
  const lead = compareHouses(s);
  // Pemain yang ketinggalan memulakan pusingan seterusnya; seri → bergilir.
  s.nextRoundStarter = lead === 'draw' ? other(s.roundStarter) : other(lead);
}

/**
 * Mulakan pusingan seterusnya: setiap pemain mengisi lubang dari rumah mengikut arah
 * agihan (bermula lubang pertama). Lubang yang tidak dapat diisi penuh menjadi hangus;
 * baki buah kekal di rumah.
 */
export function startNextRound(input: GameState): GameState {
  if (input.phase !== 'roundOver' || input.nextRoundStarter === null)
    throw new Error('Tiada pusingan untuk dimulakan');
  const s = cloneState(input);
  const n = s.config.holesPerSide;
  const seeds = s.config.seedsPerHole;
  s.burnt.fill(false);
  for (const p of [0, 1] as const) {
    const house = houseOf(p, n);
    for (const i of holesOf(p, n)) {
      if (s.board[house] >= seeds) {
        s.board[i] = seeds;
        s.board[house] -= seeds;
      } else {
        s.burnt[i] = true;
      }
    }
  }
  s.round++;
  s.phase = 'playing';
  s.current = s.nextRoundStarter as Player;
  s.roundStarter = s.current;
  s.nextRoundStarter = null;
  return s;
}

/** Jumlah semua buah di papan (untuk semakan invarian). */
export function countAll(s: GameState): number {
  const inHands = s.simul ? s.simul.hands[0] + s.simul.hands[1] : 0;
  return s.board.reduce((a, b) => a + b, 0) + inHands;
}
