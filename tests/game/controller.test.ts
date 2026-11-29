import { describe, expect, it } from 'vitest';
import { chooseFor } from '../../src/ai/choose';
import { AI_PROFILES } from '../../src/ai/personalities';
import { countAll, totalSeeds } from '../../src/engine';
import { type AiThinker, GameController } from '../../src/game/controller.svelte';
import { parseSave, SAVE_VERSION } from '../../src/game/save';
import type { MatchSetup } from '../../src/game/types';
import { seededRng } from '../../src/services/rng';

const tick = () => new Promise((r) => setTimeout(r, 0));

const fakeAi: AiThinker = {
  think: async (state, character, player) =>
    chooseFor(state, player, AI_PROFILES[character], seededRng(1), { nodeLimit: 300 }),
};

const twoP: MatchSetup = {
  mode: '2p',
  rules: 'quick',
  players: [
    { name: 'A', kind: 'human' },
    { name: 'B', kind: 'human' },
  ],
};
const vsAi: MatchSetup = {
  mode: 'ai',
  rules: 'traditional',
  players: [
    { name: 'Saya', kind: 'human' },
    { name: 'Cik Nurul', kind: 'ai', character: 'nurul' },
  ],
};

/** Main sehingga tamat: manusia tekan lubang sah pertama; pusingan baharu dimulakan. */
async function playToEnd(g: GameController, maxSteps = 5000) {
  for (let i = 0; i < maxSteps && g.state.phase !== 'gameOver'; i++) {
    await tick();
    if (g.animating || g.thinking !== null) continue;
    if (g.state.phase === 'roundOver') {
      g.nextRound();
      continue;
    }
    for (const p of [0, 1] as const) {
      const sel = g.selectable(p);
      if (sel.length && g.picks[p] === undefined) {
        g.tap(sel[0]);
        break;
      }
    }
    expect(countAll(g.state)).toBe(totalSeeds(g.state.config));
  }
}

describe('GameController', () => {
  it('mod dua pemain: mula serentak hingga tamat, paparan selari dengan enjin', async () => {
    const settled: string[] = [];
    const g = new GameController(twoP, {
      speed: 'instant',
      onSettled: (_s, st) => settled.push(st.phase),
    });
    g.start();
    expect(g.state.phase).toBe('simultaneous');
    expect(g.selectable(0).length).toBe(7);
    expect(g.selectable(1).length).toBe(7);
    await playToEnd(g);
    expect(g.state.phase).toBe('gameOver');
    expect(g.display).toEqual(g.state.board);
    expect(settled.at(-1)).toBe('gameOver');
  });

  it('mod AI: manusia hanya boleh tekan lubang sendiri; AI bergerak sendiri', async () => {
    const g = new GameController(vsAi, { speed: 'instant', ai: fakeAi, minThinkMs: 0 });
    g.start();
    expect(g.selectable(1)).toEqual([]); // lubang AI tidak boleh ditekan
    g.tap(8); // diabaikan
    expect(g.picks[1]).not.toBe(8);
    await playToEnd(g);
    expect(g.state.phase).toBe('gameOver');
  });

  it('tiada tindakan semasa animasi; dispose menghentikan aliran', async () => {
    const g = new GameController(twoP, { speed: 'normal' });
    g.start();
    g.tap(0);
    g.tap(8);
    await tick();
    expect(g.animating).toBe(true);
    expect(g.selectable(0)).toEqual([]);
    g.dispose();
  });
});

describe('save', () => {
  const g = new GameController(vsAi, { speed: 'instant' });
  const good = { version: SAVE_VERSION, setup: vsAi, state: g.state, savedAt: 1 };

  it('menerima save yang sah', () => {
    expect(parseSave(JSON.parse(JSON.stringify(good)))).not.toBeNull();
  });

  it('menolak save rosak / versi lain / buah tidak cukup', () => {
    expect(parseSave(null)).toBeNull();
    expect(parseSave({ ...good, version: 99 })).toBeNull();
    const bad = JSON.parse(JSON.stringify(good));
    bad.state.board[0] = 3;
    expect(parseSave(bad)).toBeNull();
    const badChar = JSON.parse(JSON.stringify(good));
    badChar.setup.players[1].character = 'tiada';
    expect(parseSave(badChar)).toBeNull();
  });
});
