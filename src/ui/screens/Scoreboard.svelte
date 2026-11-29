<script lang="ts">
import { characterById } from '../../data/characters';
import { progress } from '../../game/progress.svelte';
import { summary } from '../../game/progression';
import { sfx } from '../../services/audio';
import ScreenHeader from '../components/ScreenHeader.svelte';

type Tab = 'me' | 'local' | 'history';
let { onback, initialTab = 'me' }: { onback: () => void; initialTab?: Tab } = $props();
// svelte-ignore state_referenced_locally
let tab: Tab = $state(initialTab);
let sortBy: 'wins' | 'rate' | 'ai' = $state('wins');

const p = $derived(progress.profile);
const sm = $derived(summary(p));
const rate = (e: { wins: number; games: number }) => (e.games ? e.wins / e.games : 0);
const board = $derived(
  Object.entries(p.leaderboard)
    .map(([name, e]) => ({ name, ...e }))
    .sort((a, b) =>
      sortBy === 'wins'
        ? b.wins - a.wins
        : sortBy === 'rate'
          ? rate(b) - rate(a)
          : b.aiDefeated.length - a.aiDefeated.length,
    ),
);
const fmtDate = (d: number) =>
  new Date(d).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' });
const fmtDur = (ms: number) => `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`;
const TABS: [Tab, string][] = [
  ['me', 'Statistik Saya'],
  ['local', 'Leaderboard'],
  ['history', 'Sejarah'],
];
</script>

<main class="scr">
  <ScreenHeader title="Scoreboard" {onback} />
  <div class="tabs" role="tablist">
    {#each TABS as [id, label] (id)}
      <button role="tab" aria-selected={tab === id} class:on={tab === id} onclick={() => { sfx('click'); tab = id; }}>{label}</button>
    {/each}
  </div>

  {#if tab === 'me'}
    <section class="stats">
      {#each [['Jumlah menang', p.stats.wins], ['Jumlah kalah', p.stats.losses], ['Jumlah seri', p.stats.draws], ['Kadar menang', `${sm.winRate}%`], ['Jumlah perlawanan', sm.total], ['Skor tertinggi', p.stats.highestScore], ['Menang berturut (terbaik)', p.stats.bestStreak], ['AI ditewaskan', `${sm.defeated}/8`], ['Tembakan terbesar', p.stats.bestCapture], ['Perlawanan 2 pemain', p.stats.games2p]] as [label, val] (label)}
        <div class="stat card"><b>{val}</b><small>{label}</small></div>
      {/each}
    </section>
  {:else if tab === 'local'}
    <p class="note">🏠 Leaderboard tempatan — hanya pemain yang pernah bermain pada peranti ini. Ini bukan leaderboard global.</p>
    <div class="sort">
      Susun: <button class:on={sortBy === 'wins'} onclick={() => (sortBy = 'wins')}>Paling banyak menang</button>
      <button class:on={sortBy === 'rate'} onclick={() => (sortBy = 'rate')}>Win rate</button>
      <button class:on={sortBy === 'ai'} onclick={() => (sortBy = 'ai')}>AI ditewaskan</button>
    </div>
    {#if board.length === 0}
      <p class="note">Belum ada rekod.</p>
    {:else}
      <ol class="lb">
        {#each board as e, i (e.name)}
          <li class="card" class:top={i === 0}>
            <span class="rank">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</span>
            <span class="nm">{e.name}</span>
            <span>{e.wins}M/{e.losses}K/{e.draws}S</span>
            <span>{Math.round(100 * rate(e))}%</span>
            <span title="AI ditewaskan">🤖 {e.aiDefeated.length}</span>
          </li>
        {/each}
      </ol>
    {/if}
  {:else}
    {#if p.history.length === 0}
      <p class="note">Belum ada perlawanan.</p>
    {:else}
      <ul class="hist">
        {#each p.history as h (h.id)}
          {@const res = h.mode === 'ai' ? (h.winner === 0 ? 'Menang' : h.winner === 1 ? 'Kalah' : 'Seri') : h.winner === 'draw' ? 'Seri' : `${h.players[h.winner]} menang`}
          <li class="card">
            <div class="top-row">
              <strong class:win={res === 'Menang'} class:loss={res === 'Kalah'}>{res}</strong>
              <span>{h.score[0]} – {h.score[1]} buah</span>
            </div>
            <div class="meta">
              {h.mode === 'ai' && h.character ? `Lawan ${characterById(h.character).name}` : `${h.players[0]} vs ${h.players[1]}`}
              · {h.mode === 'ai' ? 'Lawan AI' : 'Dua Pemain'} · {h.rules === 'quick' ? 'Pantas' : 'Tradisional'}
              · {h.rounds} pusingan · {fmtDur(h.durationMs)} {#if h.stars}· {'⭐'.repeat(h.stars)}{/if}
            </div>
            <small>{fmtDate(h.date)}</small>
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</main>

<style>
  .scr {
    grid-template-columns: minmax(0, 1fr);
    max-width: 720px;
    margin: 0 auto;
    padding: 16px 16px 40px;
    display: grid;
    gap: 14px;
  }
  .tabs {
    display: flex;
    gap: 6px;
  }
  .tabs button,
  .sort button {
    flex: 1;
    min-height: 42px;
    border-radius: 999px;
    border: 1px solid rgb(255 255 255 / 0.15);
    background: rgb(255 255 255 / 0.06);
    font-weight: 700;
    padding: 4px 10px;
  }
  .tabs .on,
  .sort .on {
    background: var(--emas);
    color: #3a2208;
  }
  .sort {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    font-size: 0.85rem;
  }
  .sort button {
    flex: 0 1 auto;
    min-height: 34px;
    font-size: 0.8rem;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 8px;
  }
  .stat {
    display: grid;
    justify-items: center;
    text-align: center;
    padding: 12px 6px;
  }
  .stat b {
    font-family: var(--font-title);
    font-size: 1.7rem;
    color: var(--emas);
  }
  .note {
    text-align: center;
    opacity: 0.8;
    margin: 0;
  }
  .lb,
  .hist {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 8px;
  }
  .lb li {
    display: grid;
    grid-template-columns: 34px 1fr auto auto auto;
    gap: 10px;
    align-items: center;
    padding: 10px 12px;
    font-size: 0.9rem;
  }
  .lb .top {
    border-color: var(--emas);
  }
  .rank {
    font-weight: 800;
    text-align: center;
  }
  .nm {
    font-weight: 800;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hist li {
    padding: 10px 14px;
    display: grid;
    gap: 2px;
  }
  .top-row {
    display: flex;
    justify-content: space-between;
  }
  .win {
    color: #6ee7a8;
  }
  .loss {
    color: #ff9ec7;
  }
  .meta {
    font-size: 0.85rem;
    opacity: 0.85;
  }
  small {
    opacity: 0.6;
  }
  @media (max-width: 480px) {
    .lb li {
      grid-template-columns: 28px 1fr auto;
    }
    .lb li span:nth-child(4),
    .lb li span:nth-child(5) {
      display: none;
    }
  }
</style>
