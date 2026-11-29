<script lang="ts">
import { ArrowLeft } from '@lucide/svelte';
import { progress } from '../../game/progress.svelte';
import type { MatchSetup, RulesId } from '../../game/types';
import { t } from '../../i18n/ms';
import { sfx } from '../../services/audio';
import RulesPicker from '../components/RulesPicker.svelte';

interface Props {
  onstart: (setup: MatchSetup) => void;
  onback: () => void;
}
let { onstart, onback }: Props = $props();

let rules: RulesId = $state('traditional');
// svelte-ignore state_referenced_locally
let p1 = $state(progress.profile.name);
let p2 = $state('');
let rotate = $state(false);

function start() {
  sfx('click');
  const a1 = progress.profile.avatar;
  const a2 = a1 === 'p2' ? 'p3' : 'p2';
  onstart({
    mode: '2p',
    rules,
    rotateTop: rotate,
    players: [
      { name: p1.trim() || t.setup.player1, kind: 'human', avatar: a1 },
      { name: p2.trim() || t.setup.player2, kind: 'human', avatar: a2 },
    ],
  });
}
</script>

<main class="setup">
  <header>
    <button class="btn ghost" onclick={onback} aria-label={t.setup.back}><ArrowLeft size={20} /></button>
    <h2>{t.menu.twoPlayer}</h2>
    <span></span>
  </header>

  <div class="card form">
    <label>
      <span>{t.setup.player1} <small>(bawah)</small></span>
      <input bind:value={p1} maxlength="16" placeholder={t.setup.player1} />
    </label>
    <label>
      <span>{t.setup.player2} <small>(atas)</small></span>
      <input bind:value={p2} maxlength="16" placeholder={t.setup.player2} />
    </label>
    <label class="check">
      <input type="checkbox" bind:checked={rotate} />
      <span>{t.setup.rotate}</span>
    </label>
  </div>

  <RulesPicker bind:value={rules} />

  <button class="btn big" onclick={start}>{t.setup.start}</button>
</main>

<style>
  .setup {
    max-width: 480px;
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
  .form {
    display: grid;
    gap: 14px;
    padding: 16px;
  }
  label {
    display: grid;
    gap: 6px;
    font-family: var(--font-title);
    font-weight: 800;
  }
  small {
    font-family: var(--font-body);
    font-weight: 400;
    opacity: 0.7;
  }
  input:not([type='checkbox']) {
    font: inherit;
    font-family: var(--font-body);
    font-weight: 400;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid rgb(255 255 255 / 0.2);
    background: rgb(0 0 0 / 0.25);
    color: var(--krim);
  }
  .check {
    grid-template-columns: auto 1fr;
    align-items: center;
    font-family: var(--font-body);
    font-weight: 400;
  }
  .check input {
    width: 22px;
    height: 22px;
    accent-color: var(--emas);
  }
  .big {
    min-height: 58px;
    font-size: 1.2rem;
  }
</style>
