/**
 * Keputusan AI: carian + personaliti + model "silap munasabah".
 * Silap dipilih hanya antara langkah yang tidak terlalu teruk (maxMistakeLoss), jadi AI
 * kelihatan manusia, bukan bodoh.
 */
import { houseOf, other, type Player } from '../engine/board';
import { applyMove, type GameState } from '../engine/rules';
import {
  applySimultaneous,
  type SimulChoices,
  simulLegalMoves,
  simulPending,
} from '../engine/simultaneous';
import type { Rng } from '../services/rng';
import { WIN_SCORE } from './evaluate';
import type { AiProfile } from './personalities';
import { type MoveScore, positionValue, search } from './search';

export interface AiDecision {
  move: number;
  /** Langkah ini sengaja bukan yang terbaik. */
  mistake: boolean;
  scores: MoveScore[];
  depth: number;
  nodes: number;
  ms: number;
}

export interface ChooseOptions {
  /** Ganti had masa (cth. simulasi guna had nod sahaja). */
  timeMs?: number;
  nodeLimit?: number;
}

function pick<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

export function chooseMove(
  state: GameState,
  profile: AiProfile,
  rng: Rng,
  opts: ChooseOptions = {},
): AiDecision {
  const res = search(state, {
    maxDepth: profile.maxDepth,
    timeMs: opts.nodeLimit !== undefined ? opts.timeMs : (opts.timeMs ?? profile.timeMs),
    nodeLimit: opts.nodeLimit,
    weights: profile.weights,
  });

  // Bias gaya (agresif / gemar giliran tambahan) pada langkah akar.
  let scores = res.scores;
  if (profile.captureBonus || profile.extraTurnBonus) {
    scores = scores
      .map(({ move, score }) => {
        const r = applyMove(state, move);
        let bonus = 0;
        if (r.events.some((e) => e.type === 'capture')) bonus += profile.captureBonus;
        if (r.extraTurn) bonus += profile.extraTurnBonus;
        return { move, score: score + bonus };
      })
      .sort((a, b) => b.score - a.score);
  }

  return decide(state, state.current, scores, profile, rng, {
    depth: res.depth,
    nodes: res.nodes,
    ms: res.ms,
  });
}

/** Terapkan model silap munasabah, bermurah hati & variasi pada skor langkah akar. */
function decide(
  state: GameState,
  me: Player,
  scores: MoveScore[],
  profile: AiProfile,
  rng: Rng,
  info: { depth: number; nodes: number; ms: number },
): AiDecision {
  const best = scores[0];
  const base = { scores, ...info };
  if (scores.length === 1) return { ...base, move: best.move, mistake: false };

  // Jangan sia-siakan kemenangan pasti; jangan "silap" apabila kalah pasti (tiada makna).
  const decided = Math.abs(best.score) >= WIN_SCORE;

  const n = state.config.holesPerSide;
  const lead = state.board[houseOf(me, n)] - state.board[houseOf(other(me), n)];
  const rate = lead >= profile.mercyLead ? profile.mercyMistakeRate : profile.mistakeRate;

  if (!decided && rng() < rate) {
    const plausible = scores
      .slice(1)
      .filter((s) => best.score - s.score <= profile.maxMistakeLoss && s.score > -WIN_SCORE);
    if (plausible.length > 0) {
      // Lebih cenderung kepada langkah kedua terbaik.
      const choice = rng() < 0.6 ? plausible[0] : pick(plausible, rng);
      return { ...base, move: choice.move, mistake: true };
    }
  }

  if (!decided && profile.variety > 0) {
    const close = scores.filter((s) => best.score - s.score <= profile.variety);
    return { ...base, move: pick(close, rng).move, mistake: false };
  }
  return { ...base, move: best.move, mistake: false };
}

/** Pemberat antara purata (0) dan kes terburuk (1) bagi pilihan lawan dalam fasa serentak. */
const SIMUL_PESSIMISM = 0.5;

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/**
 * Fasa serentak: simulasi setiap gabungan pilihan sendiri × pilihan lawan (jika lawan juga
 * memilih), nilai keputusan dengan carian, kemudian gabungkan purata & kes terburuk.
 */
function chooseSimul(
  state: GameState,
  me: Player,
  profile: AiProfile,
  rng: Rng,
  opts: ChooseOptions,
): AiDecision {
  const start = now();
  const opp = other(me);
  const mine = simulLegalMoves(state, me);
  const theirs = simulPending(state).includes(opp) ? simulLegalMoves(state, opp) : [];
  const combos = mine.length * Math.max(1, theirs.length);
  const timeMs = opts.nodeLimit !== undefined ? opts.timeMs : (opts.timeMs ?? profile.timeMs);
  const sopts = {
    maxDepth: profile.maxDepth,
    weights: profile.weights,
    timeMs: timeMs !== undefined ? timeMs / combos : undefined,
    nodeLimit: opts.nodeLimit !== undefined ? Math.max(50, opts.nodeLimit / combos) : undefined,
  };
  let nodes = 0;
  const scores: MoveScore[] = mine.map((m) => {
    const values = (theirs.length ? theirs : [undefined]).map((o) => {
      const choices: SimulChoices = { [me]: m };
      if (o !== undefined) choices[opp] = o;
      const r = applySimultaneous(state, choices);
      const v = positionValue(r.state, me, sopts);
      nodes += v.nodes;
      let bonus = 0;
      if (r.events.some((e) => e.type === 'capture' && e.player === me))
        bonus += profile.captureBonus;
      if (r.pending.includes(me)) bonus += profile.extraTurnBonus;
      return v.value + bonus;
    });
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const worst = Math.min(...values);
    return { move: m, score: mean * (1 - SIMUL_PESSIMISM) + worst * SIMUL_PESSIMISM };
  });
  scores.sort((a, b) => b.score - a.score);
  return decide(state, me, scores, profile, rng, {
    depth: profile.maxDepth,
    nodes,
    ms: now() - start,
  });
}

/**
 * Pilih langkah untuk `player` dalam apa jua fasa.
 * Fasa serentak: AI tidak tahu pilihan lawan, jadi ia menimbang semua kemungkinan pilihan lawan.
 */
export function chooseFor(
  state: GameState,
  player: Player,
  profile: AiProfile,
  rng: Rng,
  opts: ChooseOptions = {},
): AiDecision {
  if (state.phase === 'simultaneous') return chooseSimul(state, player, profile, rng, opts);
  if (state.phase !== 'playing' || state.current !== player)
    throw new Error(`Bukan giliran pemain ${player}`);
  return chooseMove(state, profile, rng, opts);
}
