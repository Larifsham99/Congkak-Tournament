import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  advance,
  countAll,
  createGame,
  type GameState,
  type RulesConfig,
  TRADITIONAL_RULES,
  totalSeeds,
} from '../../src/engine';

const MAX_DECISIONS = 20_000;

/** Main sehingga tamat dengan pilihan rawak; semak invarian pada setiap titik keputusan. */
function playout(config: RulesConfig, picks: number[]): GameState {
  let s = createGame(config);
  const total = totalSeeds(config);
  let k = 0;
  for (let step = 0; step < MAX_DECISIONS; step++) {
    if (s.phase === 'gameOver') return s;
    const prev = s;
    s = advance(s, (_s, _p, legal) => {
      expect(legal.length).toBeGreaterThan(0);
      return legal[picks[k++ % picks.length] % legal.length];
    }).state;
    expect(countAll(s)).toBe(total); // tiada buah hilang / berganda
    expect(s.board.every((v) => Number.isInteger(v) && v >= 0)).toBe(true);
    s.burnt.forEach((b, i) => {
      if (b) expect(s.board[i]).toBe(0);
    });
    if (prev.phase === 'simultaneous') expect(s.round).toBe(1);
    if (s.phase === 'simultaneous') expect(s.simul).not.toBeNull();
    else expect(s.simul).toBeNull();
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
  simultaneousStart: fc.boolean(),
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
