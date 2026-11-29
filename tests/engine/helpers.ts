import { createGame, type GameState, type RulesConfig, TRADITIONAL_RULES } from '../../src/engine';

/** Bina keadaan ujian dengan papan tertentu (indeks → bilangan buah). Lain-lain = 0. */
export function stateWith(
  seeds: Record<number, number>,
  opts: { current?: 0 | 1; config?: Partial<RulesConfig>; burnt?: number[] } = {},
): GameState {
  const s = createGame({ ...TRADITIONAL_RULES, ...opts.config });
  s.board.fill(0);
  for (const [i, v] of Object.entries(seeds)) s.board[Number(i)] = v;
  for (const i of opts.burnt ?? []) s.burnt[i] = true;
  s.current = opts.current ?? 0;
  s.phase = 'playing';
  s.simul = null;
  return s;
}
