<script lang="ts">
import { onMount } from 'svelte';
import { persist, progress, resetProgress } from '../../game/progress.svelte';
import { clearSave } from '../../game/save';
import { saveSettings, settings } from '../../game/settings.svelte';
import type { Speed } from '../../game/types';
import { setVolumes, sfx } from '../../services/audio';
import Modal from '../components/Modal.svelte';
import ScreenHeader from '../components/ScreenHeader.svelte';

let { onback, ontutorial }: { onback: () => void; ontutorial: () => void } = $props();

let persisted: boolean | null = $state(null);
let confirmAll = $state(false);
let online = $state(navigator.onLine);

onMount(async () => {
  try {
    persisted = (await navigator.storage?.persisted?.()) ?? null;
  } catch {
    persisted = null;
  }
});

function changed() {
  saveSettings();
  setVolumes(settings);
}
const SPEEDS: [Speed, string][] = [
  ['normal', 'Normal'],
  ['fast', 'Laju'],
  ['instant', 'Kilat'],
];

async function wipeAll() {
  resetProgress();
  progress.profile.tutorialDone = false;
  progress.profile.welcomed = false;
  persist();
  await clearSave();
  confirmAll = false;
  location.reload();
}
</script>

<main class="scr">
  <ScreenHeader title="Tetapan" {onback} />

  <section class="card box">
    <h3>🔊 Audio</h3>
    <label class="row"><input type="checkbox" bind:checked={settings.muted} onchange={changed} /> Senyap (mute)</label>
    {#each [['master', 'Kelantangan utama'], ['music', 'Muzik latar'], ['sfx', 'Kesan bunyi']] as [key, label] (key)}
      <label class="slider">
        <span>{label}</span>
        <input type="range" min="0" max="1" step="0.05" bind:value={settings[key as 'master' | 'music' | 'sfx']} onchange={() => { changed(); sfx('seed'); }} />
        <b>{Math.round(settings[key as 'master' | 'music' | 'sfx'] * 100)}%</b>
      </label>
    {/each}
  </section>

  <section class="card box">
    <h3>✨ Paparan</h3>
    <div class="seg" role="radiogroup" aria-label="Kelajuan animasi">
      <span>Kelajuan animasi</span>
      {#each SPEEDS as [id, label] (id)}
        <button role="radio" aria-checked={settings.speed === id} class:on={settings.speed === id} onclick={() => { settings.speed = id; changed(); }}>{label}</button>
      {/each}
    </div>
    <label class="row"><input type="checkbox" bind:checked={settings.reducedEffects} onchange={changed} /> Kurangkan kesan visual (confetti, gegaran)</label>
  </section>

  <section class="card box">
    <h3>📘 Bantuan</h3>
    <button class="btn secondary" onclick={ontutorial}>Ulang Tutorial</button>
  </section>

  <section class="card box">
    <h3>📶 Status Aplikasi</h3>
    <ul class="status">
      <li>Sambungan: <b>{online ? '🟢 Dalam talian' : '📴 Luar talian (semua ciri berfungsi)'}</b></li>
      <li>Data profil: <b>{progress.saved ? '✅ Tersimpan pada peranti' : '⏳ Menyimpan…'}</b></li>
      <li>Storan kekal: <b>{persisted === null ? 'Tidak diketahui' : persisted ? 'Ya' : 'Tidak (pelayar boleh padam jika storan penuh)'}</b></li>
      <li>Versi: <b>{__APP_VERSION__}</b></li>
      <li>Tiada akaun atau internet diperlukan. Semua data disimpan pada peranti ini sahaja.</li>
    </ul>
  </section>

  <section class="card box">
    <h3>⚠️ Data</h3>
    <button class="btn ghost danger" onclick={() => (confirmAll = true)}>Padam Semua Data</button>
  </section>

  <p class="brand">CONGKAK LEGEND · oleh <b>MAWAR IKHLAS DIGITAL</b></p>
</main>

<svelte:window ononline={() => (online = true)} onoffline={() => (online = false)} />

<Modal open={confirmAll} title="Padam semua data?" icon="🗑️" onclose={() => (confirmAll = false)}>
  <p>Profil, statistik, kemajuan, lencana, sejarah dan permainan yang disimpan akan dipadam sepenuhnya. Tindakan ini tidak boleh dibatalkan.</p>
  {#snippet actions()}
    <button class="btn pink" onclick={wipeAll}>Ya, Padam</button>
    <button class="btn secondary" onclick={() => (confirmAll = false)}>Batal</button>
  {/snippet}
</Modal>

<style>
  .scr {
    grid-template-columns: minmax(0, 1fr);
    max-width: 640px;
    margin: 0 auto;
    padding: 16px 16px 40px;
    display: grid;
    gap: 14px;
  }
  .box {
    padding: 14px;
    display: grid;
    gap: 10px;
  }
  h3 {
    color: var(--emas);
    font-size: 1.15rem;
  }
  .row {
    display: flex;
    gap: 10px;
    align-items: center;
    min-height: 40px;
  }
  .row input {
    width: 22px;
    height: 22px;
    accent-color: var(--emas);
  }
  .slider {
    display: grid;
    grid-template-columns: 130px 1fr 48px;
    gap: 10px;
    align-items: center;
  }
  .slider input {
    accent-color: var(--emas);
    width: 100%;
  }
  .seg {
    display: flex;
    gap: 6px;
    align-items: center;
    flex-wrap: wrap;
  }
  .seg span {
    flex: 1 0 100%;
  }
  .seg button {
    flex: 1;
    min-height: 40px;
    border-radius: 999px;
    border: 1px solid rgb(255 255 255 / 0.15);
    background: rgb(255 255 255 / 0.06);
    font-weight: 700;
  }
  .seg .on {
    background: var(--emas);
    color: #3a2208;
  }
  .status {
    margin: 0;
    padding-left: 18px;
    display: grid;
    gap: 6px;
    font-size: 0.92rem;
  }
  .danger {
    color: #ff9ec7;
    justify-self: start;
  }
  .brand {
    text-align: center;
    opacity: 0.7;
    font-size: 0.85rem;
  }
  .brand b {
    color: var(--mawar);
  }
  @media (max-width: 420px) {
    .slider {
      grid-template-columns: 1fr 48px;
    }
    .slider span {
      grid-column: 1 / -1;
    }
  }
</style>
