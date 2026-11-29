<script lang="ts">
import { Lock } from '@lucide/svelte';
import type { CharacterId } from '../../ai/personalities';
import { CHARACTER_LOOKS } from '../../data/avatars';
import { CHARACTERS } from '../../data/characters';
import { progress } from '../../game/progress.svelte';
import { isCharUnlocked } from '../../game/progression';
import Avatar from '../components/Avatar.svelte';
import ScreenHeader from '../components/ScreenHeader.svelte';

interface Props {
  onback: () => void;
  ontutorial: () => void;
  onchallenge: (id: CharacterId) => void;
}
let { onback, ontutorial, onchallenge }: Props = $props();
const p = $derived(progress.profile);
</script>

<main class="scr">
  <ScreenHeader title="Level & Cabaran" {onback} />
  <ol class="path">
    <li class="lvl card" class:done={p.tutorialDone}>
      <div class="num">1</div>
      <div class="ico" aria-hidden="true">📘</div>
      <div class="info">
        <strong>Kenali Congkak</strong>
        <small>Tutorial interaktif peraturan congkak</small>
        <div class="stars">{p.tutorialDone ? '✅ Selesai' : 'Belum selesai'}</div>
      </div>
      <button class="btn {p.tutorialDone ? 'secondary' : ''}" onclick={ontutorial}>{p.tutorialDone ? 'Ulang' : 'Mula'}</button>
    </li>
    {#each CHARACTERS as c, i (c.id)}
      {@const open = isCharUnlocked(p, c.id)}
      {@const rec = p.perChar[c.id]}
      <li class="lvl card" class:done={(rec?.wins ?? 0) > 0} class:locked={!open} class:boss={c.boss}>
        <div class="num">{i + 2}</div>
        <Avatar look={CHARACTER_LOOKS[c.id]} size={52} boss={c.boss} expression={(rec?.wins ?? 0) > 0 ? 'lose' : 'neutral'} />
        <div class="info">
          <strong>Cabaran {c.name}</strong>
          <small>{c.tier} · {c.title}</small>
          <div class="stars" aria-label="{rec?.stars ?? 0} daripada 3 bintang">
            {#each [1, 2, 3] as s (s)}<span class:lit={(rec?.stars ?? 0) >= s}>★</span>{/each}
          </div>
        </div>
        {#if open}
          <button class="btn {c.boss ? 'pink' : ''}" onclick={() => onchallenge(c.id)}>{(rec?.wins ?? 0) > 0 ? 'Ulang' : 'Cabar'}</button>
        {:else}
          <span class="lock" aria-label="Dikunci"><Lock size={20} /></span>
        {/if}
      </li>
    {/each}
  </ol>
  <p class="note">⭐ = menang · ⭐⭐ = menang dengan beza ≥ 20 buah · ⭐⭐⭐ = beza ≥ 40 buah</p>
</main>

<style>
  .scr {
    grid-template-columns: minmax(0, 1fr);
    max-width: 640px;
    margin: 0 auto;
    padding: 16px 16px 40px;
    display: grid;
    gap: 16px;
  }
  .path {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 10px;
  }
  .lvl {
    display: grid;
    grid-template-columns: 30px auto 1fr auto;
    align-items: center;
    gap: 12px;
    padding: 12px;
  }
  .lvl.done {
    border-color: rgb(47 163 122 / 0.6);
  }
  .lvl.boss {
    border-color: rgb(224 69 123 / 0.6);
    background: linear-gradient(90deg, rgb(224 69 123 / 0.2), transparent);
  }
  .locked {
    opacity: 0.55;
  }
  .num {
    font-family: var(--font-title);
    font-weight: 800;
    font-size: 1.3rem;
    color: var(--emas);
    text-align: center;
  }
  .ico {
    font-size: 2.2rem;
    width: 52px;
    text-align: center;
  }
  .info {
    display: grid;
    min-width: 0;
  }
  small {
    opacity: 0.75;
  }
  .stars {
    color: rgb(255 255 255 / 0.25);
    font-size: 1.1rem;
  }
  .stars .lit {
    color: var(--emas);
  }
  .lock {
    padding: 0 12px;
    opacity: 0.8;
  }
  .note {
    text-align: center;
    font-size: 0.85rem;
    opacity: 0.7;
  }
  @media (max-width: 420px) {
    .lvl {
      grid-template-columns: 22px auto 1fr;
    }
    .lvl .btn,
    .lvl .lock {
      grid-column: 1 / -1;
    }
  }
</style>
