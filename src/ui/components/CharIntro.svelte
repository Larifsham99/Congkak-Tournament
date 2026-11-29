<script lang="ts">
/** Pengenalan karakter & pengesahan mula bermain. Mak Intan: kesan Boss Level. */
import { Star } from '@lucide/svelte';
import { onMount } from 'svelte';
import { fade, scale } from 'svelte/transition';
import type { CharacterId } from '../../ai/personalities';
import { CHARACTER_LOOKS } from '../../data/avatars';
import { characterById } from '../../data/characters';
import { progress } from '../../game/progress.svelte';
import { settings } from '../../game/settings.svelte';
import type { RulesId } from '../../game/types';
import { sfx } from '../../services/audio';
import Avatar from './Avatar.svelte';
import RulesPicker from './RulesPicker.svelte';

interface Props {
  id: CharacterId;
  onstart: (rules: RulesId) => void;
  oncancel: () => void;
}
let { id, onstart, oncancel }: Props = $props();

const c = $derived(characterById(id));
const rec = $derived(progress.profile.perChar[id]);
let rules: RulesId = $state('traditional');

onMount(() => sfx(characterById(id).boss ? 'boss' : 'whoosh'));
</script>

<div class="wrap" class:boss={c.boss} class:shake={c.boss && !settings.reducedEffects} transition:fade={{ duration: 150 }}>
  <div class="panel card" role="dialog" aria-modal="true" aria-labelledby="ci-name" transition:scale={{ duration: 250, start: 0.85 }}>
    {#if c.boss}
      <div class="bosstag">⚠️ BOSS LEVEL ⚠️</div>
    {/if}
    <Avatar look={CHARACTER_LOOKS[id]} expression="happy" size={120} boss={c.boss} label={c.name} />
    <h2 id="ci-name">{c.name}</h2>
    <div class="title">{c.title}</div>
    <div class="tier">
      <span class="badge" class:bossbadge={c.boss}>{c.tier}</span>
      <span class="stars" aria-label="{c.stars} bintang kesukaran">
        {#each Array(5) as _, i (i)}<Star size={14} fill={i < c.stars ? 'currentColor' : 'none'} />{/each}
      </span>
    </div>
    <blockquote>“{c.intro}”</blockquote>
    <p class="pers">{c.personality}</p>
    <div class="rec">
      Rekod anda: <b>{rec?.wins ?? 0}</b> menang · <b>{rec?.losses ?? 0}</b> kalah · <b>{rec?.draws ?? 0}</b> seri
      {#if rec?.stars}· {'⭐'.repeat(rec.stars)}{/if}
    </div>
    <RulesPicker bind:value={rules} />
    <div class="actions">
      <button class="btn {c.boss ? 'pink' : ''}" onclick={() => { sfx('click'); onstart(rules); }}>
        {c.boss ? 'Terima Cabaran!' : 'Mula Bermain'}
      </button>
      <button class="btn secondary" onclick={oncancel}>Batal</button>
    </div>
  </div>
</div>

<style>
  .wrap {
    position: fixed;
    inset: 0;
    z-index: 55;
    display: grid;
    place-items: center;
    padding: 16px;
    background: rgb(10 6 20 / 0.75);
    backdrop-filter: blur(3px);
    overflow: auto;
  }
  .wrap.boss {
    background: radial-gradient(circle, rgb(120 10 50 / 0.75), rgb(10 0 8 / 0.92));
  }
  .shake {
    animation: shake 0.5s ease-in-out 0.1s 2;
  }
  .panel {
    width: min(420px, 100%);
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 20px;
    text-align: center;
    background: linear-gradient(180deg, #3a2c58, #251b3c);
  }
  .boss .panel {
    border-color: #ffd54a;
    box-shadow:
      0 0 0 2px rgb(255 213 74 / 0.5),
      0 0 40px 8px rgb(224 69 123 / 0.5);
  }
  .bosstag {
    font-family: var(--font-title);
    font-weight: 800;
    color: #ffd54a;
    letter-spacing: 0.1em;
    animation: blink 0.8s steps(2) infinite;
  }
  h2 {
    font-size: 1.8rem;
    color: var(--emas);
  }
  .title {
    opacity: 0.85;
  }
  .tier {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .badge {
    padding: 1px 10px;
    border-radius: 999px;
    background: rgb(255 255 255 / 0.12);
    font-size: 0.8rem;
    font-weight: 700;
  }
  .bossbadge {
    background: var(--mawar);
  }
  .stars {
    display: inline-flex;
    color: var(--emas);
  }
  blockquote {
    margin: 6px 0 0;
    padding: 10px 14px;
    border-radius: 14px;
    background: rgb(255 255 255 / 0.08);
    font-style: italic;
  }
  .pers {
    margin: 0;
    font-size: 0.9rem;
    opacity: 0.8;
  }
  .rec {
    font-size: 0.85rem;
    opacity: 0.85;
    margin-bottom: 6px;
  }
  .actions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
    margin-top: 10px;
  }
  @keyframes shake {
    25% {
      transform: translate(-6px, 2px);
    }
    50% {
      transform: translate(6px, -2px);
    }
    75% {
      transform: translate(-3px, 1px);
    }
  }
  @keyframes blink {
    50% {
      opacity: 0.4;
    }
  }
</style>
