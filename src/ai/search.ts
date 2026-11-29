/**
 * Carian minimax + alpha-beta + iterative deepening + transposition table.
 * Giliran tambahan dikendalikan secara semula jadi: pemain yang sama kekal memaksimumkan/
 * meminimumkan pada lapis seterusnya.
 */
import type { Player } from '../engine/board';
import { applyMove, type GameState, legalMoves } from '../engine/rules';
import { type EvalWeights, evaluate, WIN_SCORE } from './evaluate';

export interface SearchOptions {
  /** Kedalaman maksimum (lapis). */
  maxDepth: number;
  /** Had masa (ms). Kedalaman lengkap terakhir digunakan jika masa tamat. */
  timeMs?: number;
  /** Had nod (deterministik, untuk ujian & simulasi). */
  nodeLimit?: number;
  weights: EvalWeights;
  /** Sudut pandangan skor (lalai: pemain semasa di akar). */
  perspective?: Player;
}

export interface MoveScore {
  move: number;
  score: number;
}

export interface SearchResult {
  /** Skor setiap langkah akar, disusun menurun. */
  scores: MoveScore[];
  depth: number;
  nodes: number;
  ms: number;
}

const EXACT = 0;
const LOWER = 1;
const UPPER = 2;

interface TTEntry {
  depth: number;
  value: number;
  flag: number;
  best: number;
}

class Abort extends Error {}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export function search(root: GameState, opts: SearchOptions): SearchResult {
  const start = now();
  const me: Player = opts.perspective ?? root.current;
  const deadline = opts.timeMs !== undefined ? start + opts.timeMs : Number.POSITIVE_INFINITY;
  const nodeLimit = opts.nodeLimit ?? Number.POSITIVE_INFINITY;
  const tt = new Map<string, TTEntry>();
  let nodes = 0;

  const keyOf = (s: GameState) => `${s.current}${s.round}:${s.board.join(',')}`;

  function ordered(s: GameState, moves: number[], ttBest: number | undefined): number[] {
    const n = s.config.holesPerSide;
    const start = s.current === 0 ? 0 : n + 1;
    // Langkah TT dahulu, kemudian langkah yang terus sampai ke rumah (giliran tambahan).
    return moves
      .map((m) => {
        let k = 0;
        if (m === ttBest) k = 2;
        else if (s.board[m] === n - (m - start)) k = 1;
        return { m, k };
      })
      .sort((a, b) => b.k - a.k)
      .map((x) => x.m);
  }

  function minimax(s: GameState, depth: number, alpha: number, beta: number): number {
    nodes++;
    if ((nodes & 1023) === 0 && now() > deadline) throw new Abort();
    if (nodes > nodeLimit) throw new Abort();
    if (s.phase !== 'playing' || depth === 0) return evaluate(s, me, opts.weights);

    const key = keyOf(s);
    const hit = tt.get(key);
    if (hit && hit.depth >= depth) {
      if (hit.flag === EXACT) return hit.value;
      if (hit.flag === LOWER && hit.value >= beta) return hit.value;
      if (hit.flag === UPPER && hit.value <= alpha) return hit.value;
    }

    const a0 = alpha;
    const b0 = beta;
    const maximizing = s.current === me;
    let best = maximizing ? -Infinity : Infinity;
    let bestMove = -1;
    for (const m of ordered(s, legalMoves(s), hit?.best)) {
      const v = minimax(applyMove(s, m, { events: false }).state, depth - 1, alpha, beta);
      if (maximizing ? v > best : v < best) {
        best = v;
        bestMove = m;
      }
      if (maximizing) alpha = Math.max(alpha, v);
      else beta = Math.min(beta, v);
      if (alpha >= beta) break;
    }

    const flag = best <= a0 ? UPPER : best >= b0 ? LOWER : EXACT;
    tt.set(key, { depth, value: best, flag, best: bestMove });
    return best;
  }

  const moves = legalMoves(root);
  if (moves.length === 0) throw new Error('Tiada langkah sah untuk AI');
  const children = moves.map((m) => ({ m, s: applyMove(root, m, { events: false }).state }));

  let scores: MoveScore[] = moves.map((m) => ({ move: m, score: 0 }));
  let depthDone = 0;
  try {
    for (let d = 1; d <= opts.maxDepth; d++) {
      // Skor tepat setiap langkah akar (tetingkap penuh) — diperlukan untuk model silap.
      const iter = children.map(({ m, s }) => ({
        move: m,
        score: minimax(s, d - 1, -Infinity, Infinity),
      }));
      scores = iter.sort((a, b) => b.score - a.score);
      depthDone = d;
      if (Math.abs(scores[0].score) >= WIN_SCORE) break; // kemenangan/kekalahan pasti ditemui
      // Susun anak mengikut skor terkini untuk lelaran seterusnya.
      children.sort((x, y) => order(y.m) - order(x.m));
    }
  } catch (e) {
    if (!(e instanceof Abort)) throw e;
    if (depthDone === 0) {
      // Tiada lelaran lengkap: guna penilaian statik.
      scores = children
        .map(({ m, s }) => ({ move: m, score: evaluate(s, me, opts.weights) }))
        .sort((a, b) => b.score - a.score);
    }
  }

  function order(m: number): number {
    return scores.find((x) => x.move === m)?.score ?? 0;
  }

  return { scores, depth: depthDone, nodes, ms: now() - start };
}

/**
 * Nilai sesuatu kedudukan dari sudut pandangan `me` (maks jika giliran `me`, min jika lawan).
 * Kedudukan bukan fasa bermain dinilai secara statik.
 */
export function positionValue(
  s: GameState,
  me: Player,
  opts: SearchOptions,
): { value: number; nodes: number } {
  if (s.phase !== 'playing') return { value: evaluate(s, me, opts.weights), nodes: 1 };
  const r = search(s, { ...opts, perspective: me });
  const value = s.current === me ? r.scores[0].score : r.scores[r.scores.length - 1].score;
  return { value, nodes: r.nodes };
}
