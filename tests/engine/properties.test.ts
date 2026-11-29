import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  applyMove,
  countAll,
  createGame,
  type GameState,
  legalMoves,
  type RulesConfig,
  startNextRound,
  TRADITIONAL_RULES,
  totalSeeds,
} from '../../src/engine';

const MAX_MOVES = 20_000;

/** Main sehingga tamat dengan pilihan rawak; semak invarian pada setiap langkah. */
function playout(config: RulesConfig, picks: number[]): GameState {
  let s = createGame(config);
  const total = totalSeeds(config);
  for (let k = 0; k < MAX_MOVES; k++) {
    if (s.phase === 'gameOver') return s;
    if (s.phase === 'roundOver') {
      s = startNextRound(s);
      expect(countAll(s)).toBe(total);
      continue;
    }
    const moves = legalMoves(s);
    expect(moves.length).toBeGreaterThan(0);
    const mover = s.current;
    const r = applyMove(s, moves[picks[k % picks.length] % moves.length]);
    s = r.state;
    expect(countAll(s)).toBe(total); // tiada buah hilang / berganda
    expect(s.board.every((v) => Number.isInteger(v) && v >= 0)).toBe(true);
    s.burnt.forEach((b, i) => {
      if (b) expect(s.board[i]).toBe(0);
    });
    if (s.phase === 'playing') expect(s.current).toBe(r.extraTurn ? mover : 1 - mover);
  }
  throw new Error('Permainan tidak tamat');
}

const configArb = fc.record({
  holesPerSide: fc.integer({ min: 3, max: 9 }),
  seedsPerHole: fc.integer({ min: 1, max: 10 }),
  relaySowing: fc.boolean(),
  captureRequiresLap: fc.boolean(),
  multiRound: fc.boolean(),
  maxRounds: fc.constant(30),
  firstPlayer: fc.constantFrom<0 | 1>(0, 1),
});
const picksArb = fc.array(fc.nat(100), { minLength: 1, maxLength: 64 });

describe('sifat enjin (property-based)', () => {
  it('peraturan tradisional: invarian kekal & permainan sentiasa tamat', () => {
    fc.assert(
      fc.property(picksArb, (picks) => {
        const s = playout(TRADITIONAL_RULES, picks);
        expect(s.winner).not.toBeNull();
      }),
      { numRuns: 40 },
    );
  }, 60_000);

  it('semua konfigurasi: invarian kekal & permainan sentiasa tamat', () => {
    fc.assert(
      fc.property(configArb, picksArb, (config, picks) => {
        playout(config, picks);
      }),
      { numRuns: 200 },
    );
  }, 60_000);
});
