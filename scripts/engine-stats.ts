/** Statistik enjin: panjang permainan, rantaian main bersambung, kitaran. Jalankan: npm run stats */
import {
  applyMove,
  createGame,
  legalMoves,
  QUICK_RULES,
  startNextRound,
  TRADITIONAL_RULES,
} from '../src/engine';

function run(config: typeof TRADITIONAL_RULES, games: number) {
  let moves = 0,
    rounds = 0,
    maxSow = 0,
    cycles = 0,
    limits = 0,
    maxMoves = 0,
    sows = 0;
  const t0 = performance.now();
  for (let g = 0; g < games; g++) {
    let s = createGame(config);
    let m = 0;
    while (s.phase !== 'gameOver') {
      if (s.phase === 'roundOver') {
        s = startNextRound(s);
        continue;
      }
      const lm = legalMoves(s);
      const r = applyMove(s, lm[Math.floor(Math.random() * lm.length)]);
      const n = r.events.filter((e) => e.type === 'sow').length;
      sows += n;
      maxSow = Math.max(maxSow, n);
      const last = r.events.find((e) => e.type === 'turnEnd');
      if (last && last.type === 'turnEnd' && last.reason === 'cycle') cycles++;
      if (last && last.type === 'turnEnd' && last.reason === 'stepLimit') limits++;
      s = r.state;
      m++;
    }
    moves += m;
    rounds += s.round;
    maxMoves = Math.max(maxMoves, m);
  }
  const ms = performance.now() - t0;
  console.log({
    games,
    avgMoves: moves / games,
    maxMoves,
    avgRounds: rounds / games,
    avgSowPerMove: sows / moves,
    maxSow,
    cycles,
    limits,
    msPerMove: ms / moves,
  });
}
run(QUICK_RULES, 500);
run(TRADITIONAL_RULES, 200);
