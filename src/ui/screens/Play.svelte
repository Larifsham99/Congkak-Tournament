<script lang="ts">
import { CircleHelp, FastForward, Gauge, Menu } from '@lucide/svelte';
import { onDestroy, onMount } from 'svelte';
import { fly, scale } from 'svelte/transition';
import { achievementById } from '../../data/achievements';
import { characterById } from '../../data/characters';
import { houseOf, type Player } from '../../engine/board';
import type { GameController } from '../../game/controller.svelte';
import { feedback } from '../../game/feedback.svelte';
import { progress } from '../../game/progress.svelte';
import { saveSettings, settings } from '../../game/settings.svelte';
import type { Speed } from '../../game/types';
import { t } from '../../i18n/ms';
import { sfx } from '../../services/audio';
import Avatar from '../components/Avatar.svelte';
import Board from '../components/Board.svelte';
import Modal from '../components/Modal.svelte';
import RulesSheet from '../components/RulesSheet.svelte';
import { lookOf } from '../lib/looks';

interface Props {
  game: GameController;
  onexit: () => void;
  onrestart: () => void;
}
let { game, onexit, onrestart }: Props = $props();

let pauseOpen = $state(false);
let confirmExit = $state(false);
let helpOpen = $state(false);
const n = $derived(game.state.config.holesPerSide);
const phase = $derived(game.state.phase);
const isAi = $derived(game.setup.mode === 'ai');
const rotateTop = $derived(game.setup.mode === '2p' && !!game.setup.rotateTop);
const aiChar = $derived(
  game.setup.players[1].character ? characterById(game.setup.players[1].character) : null,
);
const isBoss = $derived(!!aiChar?.boss);
const rewards = $derived(phase === 'gameOver' ? progress.lastRewards : null);

onMount(() => game.start());
onDestroy(() => game.dispose());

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
const exprOf = (p: Player) => (game.thinking === p ? 'thinking' : feedback.expr[p]);

const SPEEDS: Speed[] = ['normal', 'fast', 'instant'];
function cycleSpeed() {
  const next = SPEEDS[(SPEEDS.indexOf(game.speed) + 1) % SPEEDS.length];
  game.speed = next;
  settings.speed = next;
  saveSettings();
  sfx('click');
}

const winner = $derived(game.state.winner);
const resultTitle = $derived.by(() => {
  if (winner === null) return '';
  if (winner === 'draw') return t.modal.draw;
  if (isAi) {
    if (winner === 0 && rewards?.bossDefeated) return 'MAK INTAN TEWAS!';
    return winner === 0 ? t.modal.youWin : t.modal.youLose;
  }
  return t.modal.win(game.nameOf(winner));
});
const resultIcon = $derived(
  winner === 'draw' ? '🤝' : isAi && winner === 1 ? '💪' : rewards?.bossDefeated ? '👑' : '🏆',
);
</script>

{#snippet panel(p: Player)}
  {@const info = game.setup.players[p]}
  {@const ch = info.character ? characterById(info.character) : null}
  <div class="panel card" class:active={active(p)} class:rotated={p === 1 && rotateTop} class:bosspanel={p === 1 && isBoss}>
    <Avatar look={lookOf(info)} expression={exprOf(p)} boss={ch?.boss} active={active(p)} size={52} label={info.name} />
    <div class="who">
      <div class="name">{info.name}{#if ch}<span class="tier">{ch.tier}</span>{/if}</div>
      <div class="status" aria-live="polite">{status(p)}</div>
    </div>
    <div class="score" title={t.play.house}>
      <span>{game.display[houseOf(p, n)]}</span>
      <small>{t.play.house}</small>
    </div>
    {#if feedback.bubble && feedback.bubble.player === p}
      {#key feedback.bubble.id}
        <div class="bubble" class:down={p === 1} transition:scale={{ duration: 180 }}>{feedback.bubble.text}</div>
      {/key}
    {/if}
    <div class="toasts" class:down={p === 1}>
      {#each game.toasts.filter((x) => x.player === p) as toast (toast.id)}
        <div class="toast {toast.kind}" in:fly={{ y: 12, duration: 200 }} out:fly={{ y: -12, duration: 300 }}>
          {toast.text}
        </div>
      {/each}
    </div>
  </div>
{/snippet}

<div class="play" class:boss={isBoss}>
  <header>
    <button class="btn ghost" onclick={() => { sfx('click'); pauseOpen = true; }} aria-label={t.play.menu}><Menu size={20} /></button>
    <div class="round">
      {t.play.round(game.state.round)} · {game.setup.rules === 'quick' ? t.setup.quick : t.setup.traditional}
      {#if isBoss}<span class="bosslbl">BOSS</span>{/if}
    </div>
    <div class="hdr-r">
      <button class="btn ghost" onclick={() => { sfx('click'); helpOpen = true; }} aria-label="Peraturan"><CircleHelp size={20} /></button>
      <button class="btn ghost" onclick={cycleSpeed} aria-label="{t.speed.label}: {t.speed[game.speed]}">
        <Gauge size={18} /><span class="speed">{t.speed[game.speed]}</span>
      </button>
    </div>
  </header>

  {@render panel(1)}
  <div class="board-wrap"><Board {game} /></div>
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
  <p>Permainan disimpan secara automatik.</p>
  {#snippet actions()}
    <button class="btn" onclick={() => (pauseOpen = false)}>{t.modal.resume}</button>
    <button class="btn secondary" onclick={() => { pauseOpen = false; helpOpen = true; }}>Peraturan</button>
    <button class="btn secondary" onclick={onrestart}>{t.modal.restart}</button>
    <button class="btn secondary" onclick={() => { pauseOpen = false; confirmExit = true; }}>{t.modal.exit}</button>
  {/snippet}
</Modal>

<Modal open={confirmExit} title={t.modal.exitTitle} icon="🚪" onclose={() => (confirmExit = false)}>
  <p>{t.modal.exitDesc}</p>
  {#snippet actions()}
    <button class="btn" onclick={onexit}>{t.modal.exit}</button>
    <button class="btn secondary" onclick={() => (confirmExit = false)}>{t.modal.cancel}</button>
  {/snippet}
</Modal>

<Modal open={helpOpen} title="Peraturan Congkak" icon="📜" onclose={() => (helpOpen = false)}>
  <RulesSheet />
  {#snippet actions()}
    <button class="btn" onclick={() => (helpOpen = false)}>Faham!</button>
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
    <button class="btn" onclick={() => { sfx('click'); game.nextRound(); }}>{t.modal.nextRound}</button>
  {/snippet}
</Modal>

<Modal open={phase === 'gameOver' && !game.animating} title={resultTitle} icon={resultIcon}>
  {#if isAi && aiChar}
    <div class="center">
      <Avatar look={lookOf(game.setup.players[1])} expression={winner === 0 ? 'lose' : winner === 1 ? 'win' : 'surprised'} size={72} boss={aiChar.boss} />
    </div>
  {/if}
  <div class="tally">
    {#each [0, 1] as const as p (p)}
      <div class:win={winner === p}>
        <strong>{game.nameOf(p)}</strong>
        <span class="big">{game.state.board[houseOf(p, n)]}</span>
        <small>{t.modal.seeds}</small>
      </div>
    {/each}
  </div>
  {#if rewards}
    <div class="rewards">
      {#if rewards.stars}<div class="stars">{'⭐'.repeat(rewards.stars)}{'☆'.repeat(3 - rewards.stars)}</div>{/if}
      <div>+{rewards.xp} XP · +{rewards.points} 💰</div>
      {#if rewards.levelAfter > rewards.levelBefore}<div class="lvup">⬆️ Naik ke Level {rewards.levelAfter}!</div>{/if}
      {#each rewards.missions as m (m)}<div>📅 Misi selesai: {m}</div>{/each}
      {#each rewards.newBadges as b (b)}<div>🏅 {achievementById(b)?.title}</div>{/each}
      {#if rewards.bossDefeated}<div class="lvup">👑 Tema Royal Gold dibuka! Anda kini Penumbang Ratu Congkak!</div>{/if}
      {#if rewards.outcome === 'loss'}<div class="tip">Jangan putus asa — cuba lagi!</div>{/if}
    </div>
  {/if}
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
  .play.boss {
    background: radial-gradient(80% 60% at 50% 0%, rgb(224 69 123 / 0.25), transparent 70%);
  }
  header {
    width: min(720px, 100%);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .hdr-r {
    display: flex;
    gap: 6px;
  }
  .round {
    font-family: var(--font-title);
    font-weight: 600;
    opacity: 0.9;
    text-align: center;
    font-size: 0.95rem;
  }
  .bosslbl {
    margin-left: 6px;
    padding: 0 8px;
    border-radius: 999px;
    background: var(--mawar);
    font-size: 0.75rem;
  }
  .speed {
    font-size: 0.8rem;
  }
  .panel {
    position: relative;
    width: min(560px, 100%);
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 14px 8px 8px;
    transition:
      border-color 0.2s,
      background 0.2s;
  }
  .panel.active {
    border-color: rgb(242 181 68 / 0.7);
    background: linear-gradient(180deg, rgb(242 181 68 / 0.18), rgb(242 181 68 / 0.05));
  }
  .bosspanel {
    border-color: rgb(224 69 123 / 0.6);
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
  .tier {
    margin-left: 8px;
    padding: 0 8px;
    border-radius: 999px;
    font-size: 0.7rem;
    background: rgb(255 255 255 / 0.12);
    vertical-align: middle;
  }
  .status {
    min-height: 1.3em;
    font-size: 0.88rem;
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
  .bubble {
    position: absolute;
    left: 56px;
    bottom: calc(100% + 6px);
    max-width: min(320px, 75vw);
    padding: 8px 12px;
    border-radius: 14px 14px 14px 4px;
    background: var(--krim);
    color: #2a1705;
    font-weight: 700;
    font-size: 0.9rem;
    box-shadow: 0 6px 16px rgb(0 0 0 / 0.4);
    z-index: 5;
  }
  .bubble.down {
    bottom: auto;
    top: calc(100% + 6px);
    border-radius: 4px 14px 14px 14px;
  }
  .toasts {
    position: absolute;
    right: 70px;
    bottom: calc(100% - 10px);
    display: grid;
    gap: 4px;
    pointer-events: none;
    z-index: 4;
    max-width: min(300px, 70vw);
  }
  .toasts.down {
    bottom: auto;
    top: calc(100% - 10px);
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
  .toast.tip {
    border-radius: 12px;
    background: #2fa37a;
    color: #fff;
    font-family: var(--font-body);
    font-size: 0.82rem;
    padding: 6px 10px;
  }
  .board-wrap {
    display: flex;
    justify-content: center;
  }
  .skip-row {
    min-height: 44px;
  }
  .center {
    display: flex;
    justify-content: center;
    margin-bottom: 8px;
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
  .rewards {
    display: grid;
    gap: 4px;
    margin-top: 12px;
    padding: 10px;
    border-radius: 12px;
    background: rgb(0 0 0 / 0.2);
    font-size: 0.92rem;
  }
  .stars {
    font-size: 1.6rem;
    color: var(--emas);
  }
  .lvup {
    color: var(--emas);
    font-weight: 800;
  }
  .tip {
    opacity: 0.8;
  }
</style>
