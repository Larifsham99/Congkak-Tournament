import { describe, expect, it } from 'vitest';
import { missionsFor } from '../../src/data/missions';
import { THEMES } from '../../src/data/themes';
import { createGame } from '../../src/engine';
import {
  applyMatch,
  defaultProfile,
  isCharUnlocked,
  isThemeUnlocked,
  levelInfo,
  migrateProfile,
  starsFor,
} from '../../src/game/progression';
import type { MatchSetup } from '../../src/game/types';

const zero = {
  captures: [0, 0] as [number, number],
  bestCapture: [0, 0] as [number, number],
  extraTurns: [0, 0] as [number, number],
};

function finished(winner: 0 | 1 | 'draw', h0: number, h1: number) {
  const s = createGame();
  s.board.fill(0);
  s.board[7] = h0;
  s.board[15] = h1;
  s.phase = 'gameOver';
  s.simul = null;
  s.winner = winner;
  return s;
}
const vs = (character: 'nurul' | 'intan'): MatchSetup => ({
  mode: 'ai',
  rules: 'traditional',
  players: [
    { name: 'Aisyah', kind: 'human' },
    { name: 'AI', kind: 'ai', character },
  ],
});

describe('progression', () => {
  it('level & XP', () => {
    expect(levelInfo(0)).toEqual({ level: 1, into: 0, need: 100 });
    expect(levelInfo(100).level).toBe(2);
    expect(levelInfo(250)).toEqual({ level: 3, into: 0, need: 200 });
  });

  it('bintang mengikut beza buah', () => {
    expect(starsFor(1)).toBe(1);
    expect(starsFor(20)).toBe(2);
    expect(starsFor(40)).toBe(3);
  });

  it('menang membuka karakter seterusnya, memberi XP, lencana & rekod', () => {
    const p = defaultProfile();
    expect(isCharUnlocked(p, 'nurul')).toBe(true);
    expect(isCharUnlocked(p, 'raudhah')).toBe(false);
    const r = applyMatch(p, {
      setup: vs('nurul'),
      state: finished(0, 70, 28),
      stats: zero,
      durationMs: 1000,
    });
    expect(r.outcome).toBe('win');
    expect(r.stars).toBe(3);
    expect(r.newChars).toEqual(['raudhah']);
    expect(r.newBadges).toEqual(expect.arrayContaining(['first_game', 'first_win', 'three_stars']));
    expect(p.stats.wins).toBe(1);
    expect(p.perChar.nurul?.stars).toBe(3);
    expect(p.history[0].winner).toBe(0);
    expect(p.leaderboard.Aisyah.aiDefeated).toEqual(['nurul']);
    expect(r.xp).toBeGreaterThan(0);
  });

  it('kalah memutuskan rentetan; menewaskan Mak Intan membuka Royal Gold', () => {
    const p = defaultProfile();
    applyMatch(p, { setup: vs('nurul'), state: finished(0, 60, 38), stats: zero, durationMs: 1 });
    applyMatch(p, { setup: vs('nurul'), state: finished(1, 30, 68), stats: zero, durationMs: 1 });
    expect(p.stats.streak).toBe(0);
    expect(p.stats.bestStreak).toBe(1);
    const r = applyMatch(p, {
      setup: vs('intan'),
      state: finished(0, 50, 48),
      stats: zero,
      durationMs: 1,
    });
    expect(r.bossDefeated).toBe(true);
    expect(r.newThemes).toContain('diraja');
    expect(
      isThemeUnlocked(p, THEMES.find((t) => t.id === 'diraja') as (typeof THEMES)[number]),
    ).toBe(true);
  });

  it('dua pemain: leaderboard untuk kedua-dua nama', () => {
    const p = defaultProfile();
    const setup: MatchSetup = {
      mode: '2p',
      rules: 'quick',
      players: [
        { name: 'A', kind: 'human' },
        { name: 'B', kind: 'human' },
      ],
    };
    applyMatch(p, { setup, state: finished(1, 40, 58), stats: zero, durationMs: 1 });
    expect(p.leaderboard.A.losses).toBe(1);
    expect(p.leaderboard.B.wins).toBe(1);
    expect(p.badges).toContain('two_player');
  });

  it('misi harian: 3 misi berbeza & deterministik', () => {
    const a = missionsFor('2026-11-29');
    expect(a).toHaveLength(3);
    expect(new Set(a.map((m) => m.stat)).size).toBe(3);
    expect(missionsFor('2026-11-29')).toEqual(a);
  });

  it('misi selesai memberi ganjaran sekali sahaja', () => {
    const p = defaultProfile();
    const now = new Date(2026, 10, 29);
    for (let i = 0; i < 5; i++)
      applyMatch(
        p,
        {
          setup: vs('nurul'),
          state: finished(0, 60, 38),
          stats: { ...zero, captures: [3, 0], extraTurns: [5, 0] },
          durationMs: 1,
        },
        now,
      );
    const claimed = p.missions.claimed;
    expect(new Set(claimed).size).toBe(claimed.length);
  });

  it('migrasi profil rosak/lama → lalai selamat', () => {
    expect(migrateProfile(null).name).toBe('Pemain');
    const m = migrateProfile({ name: 'X', stats: { wins: 3 } });
    expect(m.name).toBe('X');
    expect(m.stats.wins).toBe(3);
    expect(m.stats.losses).toBe(0);
    expect(Array.isArray(m.badges)).toBe(true);
  });
});
