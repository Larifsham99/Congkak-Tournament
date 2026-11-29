<script lang="ts">
import { ACHIEVEMENTS } from '../../data/achievements';
import { CHARACTER_LOOKS, PLAYER_AVATARS, playerLook } from '../../data/avatars';
import { CHARACTERS } from '../../data/characters';
import { THEMES } from '../../data/themes';
import { persist, progress, resetProgress } from '../../game/progress.svelte';
import { charWins, levelInfo, summary, unlockedThemes } from '../../game/progression';
import { sfx } from '../../services/audio';
import Avatar from '../components/Avatar.svelte';
import Modal from '../components/Modal.svelte';
import ScreenHeader from '../components/ScreenHeader.svelte';

let { onback, onhistory }: { onback: () => void; onhistory: () => void } = $props();

const p = $derived(progress.profile);
const lv = $derived(levelInfo(p.xp));
const sm = $derived(summary(p));
let editing = $state(false);
let confirmReset = $state(false);
// svelte-ignore state_referenced_locally
let name = $state(progress.profile.name);
// svelte-ignore state_referenced_locally
let avatar = $state(progress.profile.avatar);

function save() {
  p.name = name.trim().slice(0, 16) || 'Pemain';
  p.avatar = avatar;
  persist();
  editing = false;
  sfx('extra');
}
</script>

<main class="scr">
  <ScreenHeader title="Profil" {onback} />

  <section class="hero card">
    <Avatar look={playerLook(p.avatar)} size={96} expression="happy" />
    <div class="who">
      <h3>{p.name}</h3>
      <div class="lv">Level {lv.level}</div>
      <div class="xpbar" role="progressbar" aria-valuenow={lv.into} aria-valuemax={lv.need} aria-label="XP"><span style:width="{(100 * lv.into) / lv.need}%"></span></div>
      <small>{lv.into} / {lv.need} XP · 💰 {p.points} mata</small>
    </div>
    <button class="btn ghost" onclick={() => { name = p.name; avatar = p.avatar; editing = true; }}>Edit</button>
  </section>

  <section class="stats">
    {#each [['Menang', p.stats.wins], ['Kalah', p.stats.losses], ['Seri', p.stats.draws], ['Permainan', sm.total], ['Kadar menang', `${sm.winRate}%`], ['Berturut terbaik', p.stats.bestStreak], ['Skor tertinggi', p.stats.highestScore], ['Tembakan', p.stats.captures]] as [label, val] (label)}
      <div class="stat card"><b>{val}</b><small>{label}</small></div>
    {/each}
  </section>

  <section class="card box">
    <h3>Karakter ditewaskan ({sm.defeated}/8)</h3>
    <div class="faces">
      {#each CHARACTERS as c (c.id)}
        <div class="face" class:beat={charWins(p, c.id) > 0} title={c.name}>
          <Avatar look={CHARACTER_LOOKS[c.id]} size={44} expression={charWins(p, c.id) > 0 ? 'lose' : 'neutral'} />
        </div>
      {/each}
    </div>
  </section>

  <section class="card box">
    <h3>Lencana ({p.badges.length}/{ACHIEVEMENTS.length})</h3>
    <div class="badges">
      {#each ACHIEVEMENTS.filter((a) => p.badges.includes(a.id)) as a (a.id)}<span title={a.title}>{a.icon}</span>{/each}
      {#if p.badges.length === 0}<small>Belum ada lencana — mula bermain!</small>{/if}
    </div>
    <h3>Tema dibuka ({unlockedThemes(p).length}/{THEMES.length})</h3>
    <small>{THEMES.filter((t) => unlockedThemes(p).includes(t.id)).map((t) => t.name).join(' · ')}</small>
  </section>

  <div class="row">
    <button class="btn secondary" onclick={onhistory}>Sejarah Perlawanan</button>
    <button class="btn ghost danger" onclick={() => (confirmReset = true)}>Reset Statistik</button>
  </div>
</main>

<Modal open={editing} title="Edit Profil" icon="✏️" onclose={() => (editing = false)}>
  <label class="field">
    <span>Nama</span>
    <input bind:value={name} maxlength="16" />
  </label>
  <div class="avatars" role="radiogroup" aria-label="Pilih avatar">
    {#each PLAYER_AVATARS as a (a.id)}
      <button class="av" class:on={avatar === a.id} role="radio" aria-checked={avatar === a.id} aria-label={a.label} onclick={() => (avatar = a.id)}>
        <Avatar look={a.look} size={52} />
      </button>
    {/each}
  </div>
  {#snippet actions()}
    <button class="btn" onclick={save}>Simpan</button>
    <button class="btn secondary" onclick={() => (editing = false)}>Batal</button>
  {/snippet}
</Modal>

<Modal open={confirmReset} title="Reset statistik?" icon="⚠️" onclose={() => (confirmReset = false)}>
  <p>Semua statistik, XP, lencana, tema dibuka, rekod karakter dan sejarah akan dipadam. Nama & avatar kekal. Tindakan ini tidak boleh dibatalkan.</p>
  {#snippet actions()}
    <button class="btn pink" onclick={() => { resetProgress(); confirmReset = false; }}>Ya, Reset</button>
    <button class="btn secondary" onclick={() => (confirmReset = false)}>Batal</button>
  {/snippet}
</Modal>

<style>
  .scr {
    grid-template-columns: minmax(0, 1fr);
    max-width: 720px;
    margin: 0 auto;
    padding: 16px 16px 40px;
    display: grid;
    gap: 14px;
  }
  .hero {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 14px;
    align-items: center;
    padding: 16px;
  }
  .who {
    display: grid;
    gap: 4px;
    min-width: 0;
  }
  h3 {
    font-size: 1.2rem;
    color: var(--emas);
    margin-bottom: 6px;
  }
  .who h3 {
    color: var(--krim);
    font-size: 1.5rem;
    margin: 0;
  }
  .lv {
    font-weight: 800;
    color: var(--emas);
  }
  .xpbar {
    height: 10px;
    border-radius: 999px;
    background: rgb(0 0 0 / 0.35);
    overflow: hidden;
  }
  .xpbar span {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, var(--emas), var(--mawar));
  }
  small {
    opacity: 0.8;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .stat {
    display: grid;
    justify-items: center;
    padding: 10px 4px;
    text-align: center;
  }
  .stat b {
    font-family: var(--font-title);
    font-size: 1.5rem;
    color: var(--emas);
  }
  .stat small {
    font-size: 0.72rem;
  }
  .box {
    padding: 14px;
  }
  .faces {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .face {
    opacity: 0.35;
    filter: grayscale(1);
  }
  .face.beat {
    opacity: 1;
    filter: none;
  }
  .badges {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 1.8rem;
    margin-bottom: 12px;
  }
  .row {
    display: flex;
    gap: 10px;
    justify-content: center;
    flex-wrap: wrap;
  }
  .danger {
    color: #ff9ec7;
  }
  .field {
    display: grid;
    gap: 6px;
    text-align: left;
    font-weight: 700;
  }
  .field input {
    font: inherit;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid rgb(255 255 255 / 0.2);
    background: rgb(0 0 0 / 0.25);
    color: var(--krim);
  }
  .avatars {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-top: 14px;
    justify-items: center;
  }
  .av {
    border: 0;
    background: none;
    padding: 3px;
    border-radius: 50%;
  }
  .av.on {
    outline: 3px solid var(--emas);
  }
  @media (max-width: 480px) {
    .stats {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>
