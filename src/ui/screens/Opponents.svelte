<script lang="ts">
/** Pilih lawan: Pilih Sendiri · Undian Rawak · Roda Bertuah · Sejarah Undian. */
import { Lock, Star } from '@lucide/svelte';
import type { CharacterId } from '../../ai/personalities';
import { CHARACTER_LOOKS } from '../../data/avatars';
import { CHARACTERS, characterById } from '../../data/characters';
import { persist, progress, recordDraw } from '../../game/progress.svelte';
import { isCharUnlocked } from '../../game/progression';
import { sfx } from '../../services/audio';
import { secureInt } from '../../services/rng';
import Avatar from '../components/Avatar.svelte';
import ScreenHeader from '../components/ScreenHeader.svelte';
import Wheel from '../components/Wheel.svelte';

type Tab = 'pick' | 'random' | 'wheel' | 'history';
interface Props {
  initialTab?: Tab;
  onchoose: (id: CharacterId, via: 'pick' | 'random' | 'wheel') => void;
  onback: () => void;
}
let { initialTab = 'pick', onchoose, onback }: Props = $props();

// svelte-ignore state_referenced_locally
let tab: Tab = $state(initialTab);
const p = $derived(progress.profile);
const unlocked = (id: CharacterId) => p.freeMode || isCharUnlocked(p, id);
const eligible = $derived(
  CHARACTERS.filter((c) => unlocked(c.id) && !p.drawExcluded.includes(c.id)).map((c) => c.id),
);

// ── Undian rawak ──
let highlight: CharacterId | null = $state(null);
let drawn: CharacterId | null = $state(null);
let drawing = $state(false);

function drawRandom() {
  if (drawing || eligible.length === 0) return;
  const pick = eligible[secureInt(eligible.length)]; // keputusan adil dahulu
  drawn = null;
  drawing = true;
  let i = secureInt(eligible.length);
  let delay = 60;
  const steps = 14 + eligible.length;
  let n = 0;
  const tick = () => {
    n++;
    i = (i + 1) % eligible.length;
    highlight = n >= steps ? pick : eligible[i];
    sfx('tick');
    if (n >= steps) {
      drawing = false;
      drawn = pick;
      sfx('extra');
      recordDraw(pick, 'random');
      if (characterById(pick).boss) sfx('boss');
      return;
    }
    delay *= 1.12;
    setTimeout(tick, delay);
  };
  tick();
}

// ── Roda ──
let wheel: Wheel | undefined = $state();
let wheelResult: CharacterId | null = $state(null);
function onWheel(id: CharacterId) {
  wheelResult = id;
  recordDraw(id, 'wheel');
  sfx(characterById(id).boss ? 'boss' : 'extra');
}

// ── Sejarah ──
const counts = $derived.by(() => {
  const m = new Map<CharacterId, number>();
  for (const d of p.draws) m.set(d.character, (m.get(d.character) ?? 0) + 1);
  return m;
});
const favourite = $derived([...counts.entries()].sort((a, b) => b[1] - a[1])[0]);
function toggleExclude(id: CharacterId) {
  const ex = p.drawExcluded;
  p.drawExcluded = ex.includes(id) ? ex.filter((x) => x !== id) : [...ex, id];
  persist();
}
function toggleFree() {
  p.freeMode = !p.freeMode;
  persist();
}
const fmt = (d: number) =>
  new Date(d).toLocaleString('ms-MY', { dateStyle: 'short', timeStyle: 'short' });
const TABS: [Tab, string][] = [
  ['pick', 'Pilih Sendiri'],
  ['random', 'Undian Rawak'],
  ['wheel', 'Roda Bertuah'],
  ['history', 'Sejarah'],
];
</script>

<main class="scr">
  <ScreenHeader title="Lawan AI" {onback} />

  <div class="tabs" role="tablist">
    {#each TABS as [id, label] (id)}
      <button role="tab" aria-selected={tab === id} class:on={tab === id} onclick={() => { sfx('click'); tab = id; }}>{label}</button>
    {/each}
  </div>

  {#if tab === 'pick'}
    <ul class="grid">
      {#each CHARACTERS as c (c.id)}
        {@const open = unlocked(c.id)}
        {@const rec = p.perChar[c.id]}
        <li class="char card" class:boss={c.boss} class:locked={!open}>
          <Avatar look={CHARACTER_LOOKS[c.id]} size={60} boss={c.boss} expression={open ? 'happy' : 'neutral'} />
          <div class="info">
            <div class="cname">{c.name}</div>
            <div class="title">{c.title}</div>
            <div class="tier">
              <span class="badge" class:bossbadge={c.boss}>{c.tier}</span>
              <span class="stars" aria-label="{c.stars} bintang">
                {#each Array(5) as _, i (i)}<Star size={12} fill={i < c.stars ? 'currentColor' : 'none'} />{/each}
              </span>
            </div>
            <p>{c.personality}</p>
            <div class="rec">
              {rec?.wins ?? 0}M · {rec?.losses ?? 0}K · {rec?.draws ?? 0}S {#if rec?.stars}· {'⭐'.repeat(rec.stars)}{/if}
            </div>
          </div>
          {#if open}
            <button class="btn {c.boss ? 'pink' : ''}" onclick={() => onchoose(c.id, 'pick')}>CABAR</button>
          {:else}
            {@const idx = CHARACTERS.findIndex((x) => x.id === c.id)}
            <div class="lockmsg"><Lock size={16} /> Tewaskan {CHARACTERS[idx - 1].name} untuk membuka</div>
          {/if}
        </li>
      {/each}
    </ul>
  {:else if tab === 'random'}
    <section class="draw">
      <p class="hint">Sistem akan memilih lawan secara rawak dan adil daripada {eligible.length} karakter layak.</p>
      <div class="pool">
        {#each eligible as id (id)}
          <div class="pc" class:hl={highlight === id}>
            <Avatar look={CHARACTER_LOOKS[id]} size={54} expression={drawn === id ? 'win' : 'neutral'} boss={characterById(id).boss && drawn === id} />
            <span>{characterById(id).name}</span>
          </div>
        {/each}
      </div>
      {#if eligible.length === 0}<p class="warn">Tiada karakter layak. Semak tetapan di tab Sejarah.</p>{/if}
      {#if drawn}
        <div class="result card" class:bossres={characterById(drawn).boss}>
          <strong>{characterById(drawn).boss ? '⚠️ BOSS: ' : 'Lawan anda: '}{characterById(drawn).name}!</strong>
          <div class="row">
            <button class="btn" onclick={() => drawn && onchoose(drawn, 'random')}>Terima Pilihan</button>
            <button class="btn secondary" onclick={drawRandom}>Undi Semula</button>
          </div>
        </div>
      {:else}
        <button class="btn big" disabled={drawing || eligible.length === 0} onclick={drawRandom}>{drawing ? 'Mengundi…' : 'UNDI SEKARANG'}</button>
      {/if}
    </section>
  {:else if tab === 'wheel'}
    <section class="draw">
      <Wheel bind:this={wheel} ids={eligible} onresult={onWheel} />
      {#if wheelResult}
        <div class="result card" class:bossres={characterById(wheelResult).boss}>
          <Avatar look={CHARACTER_LOOKS[wheelResult]} size={64} expression="win" boss={characterById(wheelResult).boss} />
          <strong>{characterById(wheelResult).boss ? '⚠️ BOSS LEVEL: ' : 'Roda memilih: '}{characterById(wheelResult).name}!</strong>
          <div class="row">
            <button class="btn" onclick={() => wheelResult && onchoose(wheelResult, 'wheel')}>Terima Lawan</button>
            <button class="btn secondary" onclick={() => { wheelResult = null; wheel?.spin(); }}>Putar Semula</button>
          </div>
        </div>
      {:else}
        <button class="btn big pink" disabled={eligible.length === 0} onclick={() => wheel?.spin()}>PUTAR RODA</button>
      {/if}
      <p class="hint">
        {p.freeMode ? 'Mod bebas: semua karakter dalam roda.' : 'Hanya karakter yang telah dibuka.'}
        {#if eligible.length < 3 && !p.freeMode}
          Tewaskan lebih ramai karakter, atau aktifkan <button class="link" onclick={() => (tab = 'history')}>Mod bebas</button> untuk roda penuh.
        {/if}
      </p>
    </section>
  {:else}
    <section class="hist">
      <div class="card box">
        <label class="check"><input type="checkbox" checked={p.freeMode} onchange={toggleFree} /> Mod bebas — semua karakter boleh dipilih & diundi (termasuk yang dikunci)</label>
      </div>
      <div class="card box">
        <h3>Kecualikan daripada undian</h3>
        <div class="excl">
          {#each CHARACTERS as c (c.id)}
            <label class="check"><input type="checkbox" checked={p.drawExcluded.includes(c.id)} onchange={() => toggleExclude(c.id)} /> {c.name}</label>
          {/each}
        </div>
      </div>
      <div class="card box">
        <h3>Statistik undian</h3>
        {#if p.draws.length === 0}
          <p class="hint">Belum ada undian.</p>
        {:else}
          <p>Jumlah undian: <b>{p.draws.length}</b>{#if favourite} · Paling kerap: <b>{characterById(favourite[0]).name}</b> ({favourite[1]}×){/if}</p>
          <ul class="counts">
            {#each CHARACTERS.filter((c) => counts.has(c.id)) as c (c.id)}
              <li><span>{c.name}</span><span class="bar" style:width="{(100 * (counts.get(c.id) ?? 0)) / (favourite?.[1] ?? 1)}%"></span><b>{counts.get(c.id)}</b></li>
            {/each}
          </ul>
          <h3>Terkini</h3>
          <ul class="recent">
            {#each p.draws.slice(0, 10) as d (d.date)}
              <li>{d.method === 'wheel' ? '🎡' : '🎲'} {characterById(d.character).name} <small>{fmt(d.date)}</small></li>
            {/each}
          </ul>
        {/if}
      </div>
    </section>
  {/if}
</main>

<style>
  .scr {
    grid-template-columns: minmax(0, 1fr);
    max-width: 880px;
    margin: 0 auto;
    padding: 16px 16px 40px;
    display: grid;
    gap: 16px;
  }
  .tabs {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding-bottom: 2px;
  }
  .tabs button {
    flex: 1 0 auto;
    min-height: 42px;
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid rgb(255 255 255 / 0.15);
    background: rgb(255 255 255 / 0.06);
    font-weight: 700;
  }
  .tabs .on {
    background: var(--emas);
    color: #3a2208;
    border-color: transparent;
  }
  .grid {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 12px;
  }
  .char {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 10px 12px;
    padding: 14px;
    align-items: start;
  }
  .char .btn,
  .lockmsg {
    grid-column: 1 / -1;
  }
  .char.boss {
    border-color: rgb(224 69 123 / 0.6);
    background: linear-gradient(180deg, rgb(224 69 123 / 0.2), rgb(224 69 123 / 0.05));
  }
  .locked {
    opacity: 0.6;
    filter: grayscale(0.6);
  }
  .lockmsg {
    display: flex;
    gap: 6px;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    padding: 10px;
    border-radius: 12px;
    background: rgb(0 0 0 / 0.25);
  }
  .cname {
    font-family: var(--font-title);
    font-weight: 800;
    font-size: 1.2rem;
  }
  .title,
  .rec {
    opacity: 0.8;
    font-size: 0.88rem;
  }
  .tier {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;
  }
  .badge {
    padding: 1px 8px;
    border-radius: 999px;
    background: rgb(255 255 255 / 0.12);
    font-size: 0.75rem;
    font-weight: 700;
  }
  .bossbadge {
    background: var(--mawar);
  }
  .stars {
    display: inline-flex;
    color: var(--emas);
  }
  p {
    margin: 6px 0 0;
    font-size: 0.88rem;
  }
  .draw {
    display: grid;
    gap: 16px;
    justify-items: center;
    text-align: center;
  }
  .pool {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    width: min(460px, 100%);
  }
  .pc {
    display: grid;
    justify-items: center;
    gap: 4px;
    padding: 8px 4px;
    border-radius: 14px;
    font-size: 0.75rem;
    transition: transform 0.1s, background 0.1s;
  }
  .pc.hl {
    background: rgb(242 181 68 / 0.3);
    transform: scale(1.08);
    outline: 2px solid var(--emas);
  }
  .result {
    display: grid;
    justify-items: center;
    gap: 10px;
    padding: 16px;
    width: min(420px, 100%);
  }
  .bossres {
    border-color: #ffd54a;
    background: linear-gradient(180deg, rgb(224 69 123 / 0.35), rgb(224 69 123 / 0.1));
    box-shadow: 0 0 30px 4px rgb(224 69 123 / 0.45);
  }
  .row {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .big {
    min-height: 58px;
    min-width: 240px;
    font-size: 1.2rem;
  }
  .hint {
    opacity: 0.75;
  }
  .link {
    border: 0;
    background: none;
    padding: 0;
    color: var(--emas);
    text-decoration: underline;
    font-weight: 700;
  }
  .warn {
    color: #ff9ec7;
  }
  .hist {
    display: grid;
    gap: 12px;
  }
  .box {
    padding: 14px;
  }
  h3 {
    font-size: 1.1rem;
    margin-bottom: 8px;
    color: var(--emas);
  }
  .check {
    display: flex;
    gap: 8px;
    align-items: center;
    min-height: 36px;
  }
  .check input {
    width: 20px;
    height: 20px;
    accent-color: var(--emas);
  }
  .excl {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  .counts,
  .recent {
    list-style: none;
    padding: 0;
    margin: 0 0 10px;
    display: grid;
    gap: 6px;
  }
  .counts li {
    display: grid;
    grid-template-columns: 110px 1fr 30px;
    align-items: center;
    gap: 8px;
    font-size: 0.9rem;
  }
  .bar {
    height: 10px;
    border-radius: 999px;
    background: var(--emas);
    min-width: 6px;
  }
  .recent small {
    opacity: 0.6;
    margin-left: 6px;
  }
</style>
