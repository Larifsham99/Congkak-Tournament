/**
 * Logik progression (tulen — tiada IO): profil, XP/level, bintang, unlock, misi, lencana.
 * Kedai reaktif & storan ada dalam progress.svelte.ts.
 */
import type { CharacterId } from '../ai/personalities';
import { ACHIEVEMENTS } from '../data/achievements';
import { CHARACTERS, characterById } from '../data/characters';
import { MISSION_REWARD, type MissionStat, missionsFor, todayKey } from '../data/missions';
import { THEMES, type Theme } from '../data/themes';
import { houseOf } from '../engine/board';
import type { GameState } from '../engine/rules';
import type { MatchSetup } from './types';

export const PROFILE_VERSION = 1;
const HISTORY_MAX = 100;

export interface CharRecord {
  wins: number;
  losses: number;
  draws: number;
  stars: number;
}

export interface MatchRecord {
  id: number;
  date: number;
  mode: 'ai' | '2p';
  rules: 'traditional' | 'quick';
  players: [string, string];
  character?: CharacterId;
  /** Pemenang: 0 / 1 / 'draw'. */
  winner: 0 | 1 | 'draw';
  score: [number, number];
  rounds: number;
  durationMs: number;
  stars?: number;
}

export interface LeaderEntry {
  games: number;
  wins: number;
  losses: number;
  draws: number;
  aiDefeated: string[];
}

export interface Profile {
  version: number;
  name: string;
  avatar: string;
  xp: number;
  points: number;
  stats: {
    wins: number;
    losses: number;
    draws: number;
    streak: number;
    bestStreak: number;
    highestScore: number;
    captures: number;
    bestCapture: number;
    games2p: number;
  };
  perChar: Partial<Record<CharacterId, CharRecord>>;
  badges: string[];
  theme: string;
  history: MatchRecord[];
  draws: { character: CharacterId; method: 'random' | 'wheel'; date: number }[];
  drawExcluded: CharacterId[];
  freeMode: boolean;
  missions: { date: string; progress: Partial<Record<MissionStat, number>>; claimed: string[] };
  tutorialDone: boolean;
  welcomed: boolean;
  hintsSeen: string[];
  leaderboard: Record<string, LeaderEntry>;
}

export function defaultProfile(): Profile {
  return {
    version: PROFILE_VERSION,
    name: 'Pemain',
    avatar: 'p1',
    xp: 0,
    points: 0,
    stats: {
      wins: 0,
      losses: 0,
      draws: 0,
      streak: 0,
      bestStreak: 0,
      highestScore: 0,
      captures: 0,
      bestCapture: 0,
      games2p: 0,
    },
    perChar: {},
    badges: [],
    theme: 'kayu',
    history: [],
    draws: [],
    drawExcluded: [],
    freeMode: false,
    missions: { date: todayKey(), progress: {}, claimed: [] },
    tutorialDone: false,
    welcomed: false,
    hintsSeen: [],
    leaderboard: {},
  };
}

/** Gabungkan data tersimpan dengan lalai (medan baharu selamat ditambah). */
export function migrateProfile(raw: unknown): Profile {
  const d = defaultProfile();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Partial<Profile>;
  return {
    ...d,
    ...r,
    version: PROFILE_VERSION,
    stats: { ...d.stats, ...(r.stats ?? {}) },
    missions: r.missions?.date ? r.missions : d.missions,
    perChar: r.perChar ?? {},
    leaderboard: r.leaderboard ?? {},
  };
}

// ── Level ──────────────────────────────────────────────
export function xpForNext(level: number): number {
  return 100 + 50 * (level - 1);
}

export function levelInfo(xp: number): { level: number; into: number; need: number } {
  let level = 1;
  let rest = xp;
  while (rest >= xpForNext(level)) {
    rest -= xpForNext(level);
    level++;
  }
  return { level, into: rest, need: xpForNext(level) };
}

// ── Unlock ─────────────────────────────────────────────
export const charWins = (p: Profile, id: CharacterId) => p.perChar[id]?.wins ?? 0;

/** Karakter dibuka jika karakter sebelumnya telah ditewaskan (Cik Nurul sentiasa terbuka). */
export function isCharUnlocked(p: Profile, id: CharacterId): boolean {
  const i = CHARACTERS.findIndex((c) => c.id === id);
  return i <= 0 || charWins(p, CHARACTERS[i - 1].id) > 0;
}

export function unlockedChars(p: Profile): CharacterId[] {
  return CHARACTERS.filter((c) => isCharUnlocked(p, c.id)).map((c) => c.id);
}

export function isThemeUnlocked(p: Profile, t: Theme): boolean {
  const u = t.unlock;
  switch (u.kind) {
    case 'free':
      return true;
    case 'level':
      return levelInfo(p.xp).level >= u.level;
    case 'wins':
      return p.stats.wins >= u.wins;
    case 'beat':
      return charWins(p, u.character as CharacterId) > 0;
    case 'badge':
      return p.badges.includes(u.badge);
    case 'points':
      return p.points >= u.points;
  }
}

export const unlockedThemes = (p: Profile) =>
  THEMES.filter((t) => isThemeUnlocked(p, t)).map((t) => t.id);

/** Bintang kemenangan berdasarkan beza buah rumah. */
export function starsFor(margin: number): number {
  return margin >= 40 ? 3 : margin >= 20 ? 2 : 1;
}

// ── Rekod perlawanan ───────────────────────────────────
export interface GameStats {
  captures: [number, number];
  bestCapture: [number, number];
  extraTurns: [number, number];
}

export interface MatchInput {
  setup: MatchSetup;
  state: GameState;
  stats: GameStats;
  durationMs: number;
  via?: 'wheel' | 'random' | 'pick' | 'level';
}

export interface Rewards {
  xp: number;
  points: number;
  stars: number;
  outcome: 'win' | 'loss' | 'draw' | '2p';
  levelBefore: number;
  levelAfter: number;
  newBadges: string[];
  newThemes: string[];
  newChars: CharacterId[];
  missions: string[];
  bossDefeated: boolean;
}

function ensureToday(p: Profile, now: Date) {
  const key = todayKey(now);
  if (p.missions.date !== key) p.missions = { date: key, progress: {}, claimed: [] };
}

function bump(p: Profile, stat: MissionStat, by: number) {
  if (by <= 0) return;
  p.missions.progress[stat] = (p.missions.progress[stat] ?? 0) + by;
}

/** Tuntut misi yang selesai; pulangkan teks misi yang baru selesai. */
function claimMissions(p: Profile): { done: string[]; xp: number; points: number } {
  const done: string[] = [];
  for (const m of missionsFor(p.missions.date)) {
    if (p.missions.claimed.includes(m.id)) continue;
    if ((p.missions.progress[m.stat] ?? 0) >= m.target) {
      p.missions.claimed.push(m.id);
      done.push(m.text);
    }
  }
  return { done, xp: done.length * MISSION_REWARD.xp, points: done.length * MISSION_REWARD.points };
}

function leader(p: Profile, name: string): LeaderEntry {
  p.leaderboard[name] ??= { games: 0, wins: 0, losses: 0, draws: 0, aiDefeated: [] };
  return p.leaderboard[name];
}

/** Semak & berikan lencana baharu. */
export function checkBadges(p: Profile, ctx: { stats?: GameStats; stars?: number } = {}): string[] {
  const has = (id: string) => p.badges.includes(id);
  const games = p.stats.wins + p.stats.losses + p.stats.draws + p.stats.games2p;
  const cond: Record<string, boolean> = {
    first_game: games >= 1,
    first_win: p.stats.wins >= 1,
    streak3: p.stats.bestStreak >= 3,
    streak5: p.stats.bestStreak >= 5,
    games10: games >= 10,
    games50: games >= 50,
    big_capture: p.stats.bestCapture >= 15,
    extra5: (ctx.stats?.extraTurns[0] ?? 0) >= 5,
    three_stars: (ctx.stars ?? 0) >= 3,
    two_player: p.stats.games2p >= 1,
    beat_alia: charWins(p, 'alia') > 0,
    beat_intan: charWins(p, 'intan') > 0,
    all_chars: CHARACTERS.every((c) => charWins(p, c.id) > 0),
    themes3: unlockedThemes(p).length >= 3,
  };
  const fresh = ACHIEVEMENTS.filter((a) => cond[a.id] && !has(a.id)).map((a) => a.id);
  p.badges.push(...fresh);
  return fresh;
}

/** Kemas kini profil selepas permainan tamat (mengubah `p`). */
export function applyMatch(p: Profile, m: MatchInput, now = new Date()): Rewards {
  ensureToday(p, now);
  const s = m.state;
  const n = s.config.holesPerSide;
  const score: [number, number] = [s.board[houseOf(0, n)], s.board[houseOf(1, n)]];
  const winner = (s.winner ?? 'draw') as 0 | 1 | 'draw';
  const levelBefore = levelInfo(p.xp).level;
  const themesBefore = unlockedThemes(p);
  const charsBefore = unlockedChars(p);
  let xp = 0;
  let points = 0;
  let stars = 0;
  let outcome: Rewards['outcome'] = '2p';
  let bossDefeated = false;
  const character = m.setup.players[1].character;

  if (m.setup.mode === 'ai' && character) {
    const c = characterById(character);
    if (!p.perChar[character]) p.perChar[character] = { wins: 0, losses: 0, draws: 0, stars: 0 };
    const rec = p.perChar[character] as CharRecord;
    const lb = leader(p, m.setup.players[0].name);
    lb.games++;
    if (winner === 0) {
      outcome = 'win';
      stars = starsFor(score[0] - score[1]);
      bossDefeated = character === 'intan' && rec.wins === 0;
      rec.wins++;
      rec.stars = Math.max(rec.stars, stars);
      p.stats.wins++;
      p.stats.streak++;
      p.stats.bestStreak = Math.max(p.stats.bestStreak, p.stats.streak);
      xp = 40 + 15 * c.stars + 10 * stars;
      points = 10 * c.stars + 5 * stars;
      lb.wins++;
      if (!lb.aiDefeated.includes(character)) lb.aiDefeated.push(character);
      bump(p, 'aiWins', 1);
      if (c.stars >= 4) bump(p, 'hardWins', 1);
    } else if (winner === 1) {
      outcome = 'loss';
      rec.losses++;
      p.stats.losses++;
      p.stats.streak = 0;
      xp = 10 + 2 * c.stars;
      points = 2;
      lb.losses++;
    } else {
      outcome = 'draw';
      rec.draws++;
      p.stats.draws++;
      xp = 20 + 5 * c.stars;
      points = 5;
      lb.draws++;
    }
    p.stats.highestScore = Math.max(p.stats.highestScore, score[0]);
    p.stats.captures += m.stats.captures[0];
    p.stats.bestCapture = Math.max(p.stats.bestCapture, m.stats.bestCapture[0]);
    bump(p, 'captures', m.stats.captures[0]);
    bump(p, 'extraTurns', m.stats.extraTurns[0]);
    if (m.via === 'wheel') bump(p, 'wheelGames', 1);
  } else {
    p.stats.games2p++;
    xp = 15;
    points = 3;
    m.setup.players.forEach((pl, i) => {
      const lb = leader(p, pl.name);
      lb.games++;
      if (winner === 'draw') lb.draws++;
      else if (winner === i) lb.wins++;
      else lb.losses++;
    });
    bump(p, 'captures', m.stats.captures[0] + m.stats.captures[1]);
    bump(p, 'extraTurns', m.stats.extraTurns[0] + m.stats.extraTurns[1]);
  }
  bump(p, 'games', 1);

  p.history.unshift({
    id: now.getTime(),
    date: now.getTime(),
    mode: m.setup.mode,
    rules: m.setup.rules,
    players: [m.setup.players[0].name, m.setup.players[1].name],
    character,
    winner,
    score,
    rounds: s.round,
    durationMs: m.durationMs,
    stars: stars || undefined,
  });
  if (p.history.length > HISTORY_MAX) p.history.length = HISTORY_MAX;

  const ms = claimMissions(p);
  p.xp += xp + ms.xp;
  p.points += points + ms.points;
  const newBadges = checkBadges(p, { stats: m.stats, stars });

  return {
    xp: xp + ms.xp,
    points: points + ms.points,
    stars,
    outcome,
    levelBefore,
    levelAfter: levelInfo(p.xp).level,
    newBadges,
    newThemes: unlockedThemes(p).filter((t) => !themesBefore.includes(t)),
    newChars: unlockedChars(p).filter((c) => !charsBefore.includes(c)),
    missions: ms.done,
    bossDefeated,
  };
}

/** Lencana untuk peristiwa bukan perlawanan (roda, tutorial). */
export function grantBadge(p: Profile, id: string): string[] {
  if (p.badges.includes(id)) return [];
  p.badges.push(id);
  return [id, ...checkBadges(p)];
}

/** Statistik ringkas daripada profil. */
export function summary(p: Profile) {
  const s = p.stats;
  const aiGames = s.wins + s.losses + s.draws;
  return {
    aiGames,
    total: aiGames + s.games2p,
    winRate: aiGames ? Math.round((100 * s.wins) / aiGames) : 0,
    defeated: CHARACTERS.filter((c) => charWins(p, c.id) > 0).length,
  };
}
