<script lang="ts">
import { ArrowLeft, Star } from '@lucide/svelte';
import type { CharacterId } from '../../ai/personalities';
import { CHARACTERS } from '../../data/characters';
import type { MatchSetup, RulesId } from '../../game/types';
import { t } from '../../i18n/ms';
import Avatar from '../components/Avatar.svelte';
import RulesPicker from '../components/RulesPicker.svelte';

interface Props {
  playerName: string;
  onstart: (setup: MatchSetup) => void;
  onback: () => void;
}
let { playerName, onstart, onback }: Props = $props();

let rules: RulesId = $state('traditional');
// svelte-ignore state_referenced_locally
let name = $state(playerName);

function challenge(id: CharacterId) {
  const c = CHARACTERS.find((x) => x.id === id);
  if (!c) return;
  onstart({
    mode: 'ai',
    rules,
    players: [
      { name: name.trim() || t.setup.player1, kind: 'human' },
      { name: c.name, kind: 'ai', character: id },
    ],
  });
}
</script>

<main class="setup">
  <header>
    <button class="btn ghost" onclick={onback} aria-label={t.setup.back}><ArrowLeft size={20} /></button>
    <h2>{t.setup.chooseOpponent}</h2>
    <span></span>
  </header>

  <div class="opts">
    <label class="name card">
      <span>{t.setup.yourName}</span>
      <input bind:value={name} maxlength="16" autocomplete="nickname" />
    </label>
    <RulesPicker bind:value={rules} />
  </div>

  <ul class="grid">
    {#each CHARACTERS as c (c.id)}
      <li class="char card" class:boss={c.boss}>
        <Avatar name={c.name} color={c.color} boss={c.boss} size={56} />
        <div class="info">
          <div class="cname">{c.name}</div>
          <div class="title">{c.title}</div>
          <div class="tier">
            <span class="badge" class:bossbadge={c.boss}>{c.tier}</span>
            <span class="stars" aria-label="{c.stars} bintang">
              {#each Array(5) as _, i (i)}
                <Star size={12} fill={i < c.stars ? 'currentColor' : 'none'} />
              {/each}
            </span>
          </div>
          <p>{c.personality}</p>
        </div>
        <button class="btn {c.boss ? 'pink' : ''}" onclick={() => challenge(c.id)}>{t.setup.challenge}</button>
      </li>
    {/each}
  </ul>
</main>

<style>
  .setup {
    max-width: 860px;
    margin: 0 auto;
    padding: 16px 16px 32px;
    display: grid;
    gap: 16px;
  }
  header {
    display: grid;
    grid-template-columns: 48px 1fr 48px;
    align-items: center;
    text-align: center;
  }
  h2 {
    color: var(--emas);
    font-size: 1.7rem;
  }
  .opts {
    display: grid;
    gap: 12px;
  }
  .name {
    display: grid;
    gap: 6px;
    padding: 12px;
    font-family: var(--font-title);
    font-weight: 800;
  }
  input {
    font: inherit;
    font-family: var(--font-body);
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid rgb(255 255 255 / 0.2);
    background: rgb(0 0 0 / 0.25);
    color: var(--krim);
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
  .char .btn {
    grid-column: 1 / -1;
  }
  .char.boss {
    border-color: rgb(224 69 123 / 0.6);
    background: linear-gradient(180deg, rgb(224 69 123 / 0.2), rgb(224 69 123 / 0.05));
  }
  .cname {
    font-family: var(--font-title);
    font-weight: 800;
    font-size: 1.2rem;
  }
  .title {
    opacity: 0.8;
    font-size: 0.9rem;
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
    opacity: 0.85;
  }
</style>
