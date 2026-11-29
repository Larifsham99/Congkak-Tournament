<script lang="ts">
import { FastForward, Gauge, Menu } from '@lucide/svelte';
import { onDestroy, onMount } from 'svelte';
import { fly } from 'svelte/transition';
import { characterById } from '../../data/characters';
import { houseOf, type Player } from '../../engine/board';
import type { GameController } from '../../game/controller.svelte';
import { saveSettings, settings } from '../../game/settings.svelte';
import type { Speed } from '../../game/types';
import { t } from '../../i18n/ms';
import Avatar from '../components/Avatar.svelte';
import Board from '../components/Board.svelte';
import Modal from '../components/Modal.svelte';

interface Props {
  game: GameController;
  onexit: () => void;
  onrestart: () => void;
}
let { game, onexit, onrestart }: Props = $props();

let pauseOpen = $state(false);
const n = $derived(game.state.config.holesPerSide);
const phase = $derived(game.state.phase);
const isAi = $derived(game.setup.mode === 'ai');
const rotateTop = $derived(game.setup.mode === '2p' && !!game.setup.rotateTop);

onMount(() => game.start());
onDestroy(() => game.dispose());

function colorOf(p: Player): string {
  const c = game.setup.players[p].character;
  return c ? characterById(c).color : p === 0 ? 'var(--p0)' : 'var(--p1)';
}

function status(p: Player): string {
  if (game.thinking === p) return t.play.thinking(game.nameOf(p));
  if (game.animating) return '';
  if (phase === 'simultaneous' && game.waitingFor.includes(p)) {
    if (!game.isHuman(p)) return t.play.simulWaiting;
    if (game.picks[p] !== undefined) return `${t.play.picked} ✓`;
    return game.state.simul?.tick ? t.play.simulPickAgain : t.play.simulPick;
  }
  if (phase === 'playing' && game.state.current === p)
    return game.isHuman(p) && isAi ? t.play.yourTurn : t.play.turnOf(game.nameOf(p));
  return '';
}

const active = (p: Player) => game.waitingFor.includes(p) && !game.animating;

const SPEEDS: Speed[] = ['normal', 'fast', 'instant'];
function cycleSpeed() {
  const next = SPEEDS[(SPEEDS.indexOf(game.speed) + 1) % SPEEDS.length];
  game.speed = next;
  settings.speed = next;
  saveSettings();
}

const winner = $derived(game.state.winner);
const resultTitle = $derived.by(() => {
  if (winner === null) return '';
  if (winner === 'draw') return t.modal.draw;
  if (isAi) return winner === 0 ? t.modal.youWin : t.modal.youLose;
  return t.modal.win(game.nameOf(winner));
});
const resultIcon = $derived(winner === 'draw' ? '🤝' : isAi && winner === 1 ? '😅' : '🏆');
</script>

{#snippet panel(p: Player)}
  {@const info = game.setup.players[p]}
  {@const ch = info.character ? characterById(info.character) : null}
  <div class="panel card" class:active={active(p)} class:rotated={p === 1 && rotateTop}>
    <Avatar name={info.name} color={colorOf(p)} boss={ch?.boss} active={active(p)} size={44} />
    <div class="who">
      <div class="name">{info.name}</div>
      <div class="status" aria-live="polite">{status(p)}</div>
    </div>
    <div class="score" title={t.play.house}>
      <span>{game.display[houseOf(p, n)]}</span>
      <small>{t.play.house}</small>
    </div>
    <div class="toasts">
      {#each game.toasts.filter((x) => x.player === p) as toast (toast.id)}
        <div class="toast {toast.kind}" in:fly={{ y: 12, duration: 200 }} out:fly={{ y: -12, duration: 300 }}>
          {toast.text}
        </div>
      {/each}
    </div>
  </div>
{/snippet}

<div class="play">
  <header>
    <button class="btn ghost" onclick={() => (pauseOpen = true)} aria-label={t.play.menu}>
      <Menu size={20} />
    </button>
    <div class="round">
      {t.play.round(game.state.round)} · {game.setup.rules === 'quick' ? t.setup.quick : t.setup.traditional}
    </div>
    <button class="btn ghost" onclick={cycleSpeed} aria-label={t.speed.label}>
      <Gauge size={18} />
      <span class="speed">{t.speed[game.speed]}</span>
    </button>
  </header>

  {@render panel(1)}

  <div class="board-wrap">
    <Board {game} />
  </div>

  {@render panel(0)}

  <div class="skip-row">
    {#if game.animating}
      <button class="btn ghost" onclick={() => game.skip()} transition:fly={{ y: 8, duration: 150 }}>
        <FastForward size={18} />
        {t.play.skip}
      </button>
    {/if}
  </div>
</div>

<Modal open={pauseOpen} title={t.modal.pauseTitle} icon="⏸️" onclose={() => (pauseOpen = false)}>
  <p>{t.modal.exitDesc}</p>
  {#snippet actions()}
    <button class="btn" onclick={() => (pauseOpen = false)}>{t.modal.resume}</button>
    <button class="btn secondary" onclick={onrestart}>{t.modal.restart}</button>
    <button class="btn secondary" onclick={onexit}>{t.modal.exit}</button>
  {/snippet}
</Modal>

<Modal open={phase === 'roundOver' && !game.animating} title={t.modal.roundOver(game.state.round)} icon="🌙">
  <div class="tally">
    {#each [0, 1] as const as p (p)}
      <div>
        <strong>{game.nameOf(p)}</strong>
        <span class="big">{game.state.board[houseOf(p, n)]}</span>
        <small>{t.modal.seeds}</small>
      </div>
    {/each}
  </div>
  {#each [0, 1] as const as p (p)}
    {#if game.burntNextRound(p) > 0}
      <p class="burnt">🔥 {t.modal.burntInfo(game.nameOf(p), game.burntNextRound(p))}</p>
    {/if}
  {/each}
  {#snippet actions()}
    <button class="btn" onclick={() => game.nextRound()}>{t.modal.nextRound}</button>
  {/snippet}
</Modal>

<Modal open={phase === 'gameOver' && !game.animating} title={resultTitle} icon={resultIcon}>
  <div class="tally">
    {#each [0, 1] as const as p (p)}
      <div class:win={winner === p}>
        <strong>{game.nameOf(p)}</strong>
        <span class="big">{game.state.board[houseOf(p, n)]}</span>
        <small>{t.modal.seeds}</small>
      </div>
    {/each}
  </div>
  {#snippet actions()}
    <button class="btn pink" onclick={onrestart}>{t.modal.playAgain}</button>
    <button class="btn secondary" onclick={onexit}>{t.modal.home}</button>
  {/snippet}
</Modal>

<style>
  .play {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  }
  header {
    width: min(720px, 100%);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .round {
    font-family: var(--font-title);
    font-weight: 600;
    opacity: 0.85;
    text-align: center;
  }
  .speed {
    font-size: 0.85rem;
  }
  .panel {
    position: relative;
    width: min(560px, 100%);
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    transition: border-color 0.2s, background 0.2s;
  }
  .panel.active {
    border-color: rgb(242 181 68 / 0.7);
    background: linear-gradient(180deg, rgb(242 181 68 / 0.18), rgb(242 181 68 / 0.05));
  }
  .rotated {
    transform: rotate(180deg);
  }
  .who {
    flex: 1;
    min-width: 0;
  }
  .name {
    font-family: var(--font-title);
    font-weight: 800;
    font-size: 1.15rem;
  }
  .status {
    min-height: 1.3em;
    font-size: 0.9rem;
    color: var(--emas);
  }
  .score {
    display: grid;
    justify-items: center;
    font-family: var(--font-title);
    font-weight: 800;
    font-size: 1.6rem;
    line-height: 1;
  }
  .score small {
    font-size: 0.7rem;
    opacity: 0.7;
    font-family: var(--font-body);
  }
  .toasts {
    position: absolute;
    right: 70px;
    top: -14px;
    display: grid;
    gap: 4px;
    pointer-events: none;
  }
  .toast {
    padding: 3px 12px;
    border-radius: 999px;
    font-family: var(--font-title);
    font-weight: 800;
    color: #2a1705;
    background: var(--emas);
    box-shadow: 0 4px 10px rgb(0 0 0 / 0.4);
  }
  .toast.capture {
    background: var(--mawar);
    color: #fff;
  }
  .toast.dead {
    background: #6c6478;
    color: #fff;
  }
  .board-wrap {
    display: flex;
    justify-content: center;
  }
  .skip-row {
    min-height: 44px;
  }
  .tally {
    display: flex;
    justify-content: center;
    gap: 28px;
  }
  .tally div {
    display: grid;
    justify-items: center;
    padding: 8px 12px;
    border-radius: 12px;
  }
  .tally .win {
    background: rgb(242 181 68 / 0.15);
  }
  .big {
    font-family: var(--font-title);
    font-weight: 800;
    font-size: 2.2rem;
    color: var(--emas);
  }
  .burnt {
    font-size: 0.9rem;
    margin: 6px 0 0;
  }
</style>
