/**
 * Simulasi AI lawan AI untuk menentukur kesukaran.
 * Jalankan: npm run sim -- --rules quick --games 40 --pairs ladder [--nodes 40000] [--seed 1]
 *   --pairs ladder : setiap karakter lawan karakter seterusnya (+ rawak lawan Nurul)
 *   --pairs all    : semua pasangan
 *   --pairs intan  : semua karakter lawan Mak Intan
 *   --pairs self   : setiap karakter lawan dirinya (ukur kelebihan pemula)
 *   --open K       : K langkah pembukaan rawak (sama untuk kedua-dua susunan tempat duduk)
 *                    supaya kelebihan pemain pertama tidak menyembunyikan kekuatan sebenar.
 */
import { chooseFor } from '../src/ai/choose';
import { AI_PROFILES, type CharacterId } from '../src/ai/personalities';
import { advance, createGame, type GameState, QUICK_RULES, TRADITIONAL_RULES } from '../src/engine';
import { type Rng, seededRng } from '../src/services/rng';

type Bot = CharacterId | 'random';
const ORDER: CharacterId[] = [
  'nurul',
  'raudhah',
  'siti',
  'paan',
  'qayyum',
  'balqis',
  'alia',
  'intan',
];

const args = new Map<string, string>();
process.argv.slice(2).forEach((a, i, all) => {
  if (a.startsWith('--')) args.set(a.slice(2), all[i + 1] ?? '');
});
const rules = args.get('rules') === 'traditional' ? TRADITIONAL_RULES : QUICK_RULES;
const games = Number(args.get('games') ?? 20);
const nodeLimit = args.has('nodes') ? Number(args.get('nodes')) : undefined;
const seed = Number(args.get('seed') ?? 1);
const mode = args.get('pairs') ?? 'ladder';
const openPlies = Number(args.get('open') ?? 0);

type Stats = { mistakes: number; moves: number; ms: number };

function move(bot: Bot, s: GameState, player: 0 | 1, legal: number[], rng: Rng, stats: Stats) {
  stats.moves++;
  if (bot === 'random') return legal[Math.floor(rng() * legal.length)];
  const d = chooseFor(s, player, AI_PROFILES[bot], rng, { nodeLimit, timeMs: undefined });
  if (d.mistake) stats.mistakes++;
  stats.ms += d.ms;
  return d.move;
}

/** `aSeat` menentukan kerusi karakter a. Mula serentak (jika aktif) menentukan siapa mula. */
function playGame(a: Bot, b: Bot, rng: Rng, openRng: Rng, aSeat: 0 | 1) {
  let s = createGame(rules);
  for (let k = 0; k < openPlies && s.phase !== 'gameOver'; k++) {
    s = advance(s, (_s, _p, legal) => legal[Math.floor(openRng() * legal.length)], {
      events: false,
    }).state;
  }
  const bots: [Bot, Bot] = aSeat === 0 ? [a, b] : [b, a];
  const stats: [Stats, Stats] = [
    { mistakes: 0, moves: 0, ms: 0 },
    { mistakes: 0, moves: 0, ms: 0 },
  ];
  let moves = 0;
  let starter: 0 | 1 | null = rules.simultaneousStart ? null : rules.firstPlayer;
  while (s.phase !== 'gameOver') {
    const wasSimul = s.phase === 'simultaneous';
    s = advance(
      s,
      (st, p, legal) => {
        moves++;
        return move(bots[p], st, p, legal, rng, stats[p]);
      },
      { events: false },
    ).state;
    if (wasSimul && s.phase !== 'simultaneous' && starter === null) starter = s.roundStarter;
  }
  const n = rules.holesPerSide;
  const houses = [s.board[n], s.board[2 * n + 1]];
  const winner = s.winner === 'draw' ? 'draw' : s.winner === aSeat ? 0 : 1;
  const aIdx = aSeat;
  const bIdx = 1 - aSeat;
  return {
    winner,
    aStarted: starter === aSeat,
    rounds: s.round,
    moves,
    stats: [stats[aIdx], stats[bIdx]],
    houses: [houses[aIdx], houses[bIdx]],
  };
}

function match(a: Bot, b: Bot) {
  let wa = 0;
  let wb = 0;
  let draws = 0;
  let moves = 0;
  let rounds = 0;
  let diff = 0;
  let starterWins = 0;
  const st = { aMs: 0, aMoves: 0, aMist: 0, bMs: 0, bMoves: 0, bMist: 0 };
  for (let g = 0; g < games; g++) {
    const r = playGame(
      a,
      b,
      seededRng(seed * 100_003 + g),
      seededRng(seed * 7_919 + (g >> 1)),
      (g % 2) as 0 | 1,
    );
    if (r.winner === 0) wa++;
    else if (r.winner === 1) wb++;
    else draws++;
    if ((r.winner === 0 && r.aStarted) || (r.winner === 1 && !r.aStarted)) starterWins++;
    moves += r.moves;
    rounds += r.rounds;
    diff += r.houses[0] - r.houses[1];
    st.aMs += r.stats[0].ms;
    st.aMoves += r.stats[0].moves;
    st.aMist += r.stats[0].mistakes;
    st.bMs += r.stats[1].ms;
    st.bMoves += r.stats[1].moves;
    st.bMist += r.stats[1].mistakes;
  }
  const pct = (x: number) => `${((100 * x) / games).toFixed(0)}%`;
  console.log(
    [
      `${a.padEnd(8)} vs ${b.padEnd(8)}`,
      `menang ${pct(wa).padStart(4)} / ${pct(wb).padStart(4)}  seri ${pct(draws).padStart(4)}`,
      `beza ${(diff / games).toFixed(1).padStart(6)}`,
      `pemula menang ${pct(starterWins).padStart(4)}`,
      `langkah ${(moves / games).toFixed(0).padStart(4)}  pusingan ${(rounds / games).toFixed(1)}`,
      `ms/langkah ${(st.aMs / st.aMoves || 0).toFixed(1)}/${(st.bMs / st.bMoves || 0).toFixed(1)}`,
      `silap ${pct(st.aMist / Math.max(1, st.aMoves / games))}/${pct(st.bMist / Math.max(1, st.bMoves / games))}`,
    ].join(' | '),
  );
}

console.log(
  `Peraturan: ${rules.multiRound ? 'tradisional' : 'pantas'} · ${games} permainan/pasangan · nod ${nodeLimit ?? '∞'} · pembukaan rawak ${openPlies}`,
);
console.log('(kiri = karakter pertama; beza = purata buah rumah kiri − kanan)');
if (mode === 'all') {
  for (let i = 0; i < ORDER.length; i++)
    for (let j = i + 1; j < ORDER.length; j++) match(ORDER[j], ORDER[i]);
} else if (mode === 'self') {
  for (const c of ['siti', 'qayyum', 'intan'] as const) match(c, c);
} else if (mode === 'intan') {
  for (const c of ORDER.slice(0, -1)) match('intan', c);
} else {
  match('nurul', 'random');
  for (let i = 1; i < ORDER.length; i++) match(ORDER[i], ORDER[i - 1]);
}
