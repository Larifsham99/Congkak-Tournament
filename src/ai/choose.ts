/**
 * Keputusan AI: carian + personaliti + model "silap munasabah".
 * Silap dipilih hanya antara langkah yang tidak terlalu teruk (maxMistakeLoss), jadi AI
 * kelihatan manusia, bukan bodoh.
 */
import { houseOf, other } from '../engine/board';
import { applyMove, type GameState } from '../engine/rules';
import type { Rng } from '../services/rng';
import { WIN_SCORE } from './evaluate';
import type { AiProfile } from './personalities';
import { type MoveScore, search } from './search';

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

  const best = scores[0];
  const base = { scores, depth: res.depth, nodes: res.nodes, ms: res.ms };
  if (scores.length === 1) return { ...base, move: best.move, mistake: false };

  // Jangan sia-siakan kemenangan pasti; jangan "silap" apabila kalah pasti (tiada makna).
  const decided = Math.abs(best.score) >= WIN_SCORE;

  const n = state.config.holesPerSide;
  const me = state.current;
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
