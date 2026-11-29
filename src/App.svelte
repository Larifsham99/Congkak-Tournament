<script lang="ts">
import { registerSW } from 'virtual:pwa-register';
import { onMount } from 'svelte';
import { fade } from 'svelte/transition';
import { AiClient } from './ai/client';
import type { CharacterId } from './ai/personalities';
import { PLAYER_AVATARS } from './data/avatars';
import { CHARACTERS } from './data/characters';
import { themeById } from './data/themes';
import type { GameState } from './engine/rules';
import { GameController } from './game/controller.svelte';
import { onAi, onGameEvent, resetFeedback, say, setExpr } from './game/feedback.svelte';
import { loadProgress, persist, progress, recordMatch } from './game/progress.svelte';
import { charWins, isCharUnlocked } from './game/progression';
import { clearSave, loadGame, type SaveRecord, saveGame } from './game/save';
import { settings } from './game/settings.svelte';
import type { HomeTarget, MatchSetup, RulesId } from './game/types';
import { setVolumes, sfx, startMusic, stopMusic, unlockAudio } from './services/audio';
import { requestPersistence } from './services/db';
import Avatar from './ui/components/Avatar.svelte';
import CharIntro from './ui/components/CharIntro.svelte';
import Modal from './ui/components/Modal.svelte';
import RewardPopups from './ui/components/RewardPopups.svelte';
import { celebrate } from './ui/lib/fx';
import Achievements from './ui/screens/Achievements.svelte';
import Home from './ui/screens/Home.svelte';
import Levels from './ui/screens/Levels.svelte';
import Opponents from './ui/screens/Opponents.svelte';
import Play from './ui/screens/Play.svelte';
import Profile from './ui/screens/Profile.svelte';
import Scoreboard from './ui/screens/Scoreboard.svelte';
import Settings from './ui/screens/Settings.svelte';
import Setup2p from './ui/screens/Setup2p.svelte';
import Themes from './ui/screens/Themes.svelte';
import Tutorial from './ui/screens/Tutorial.svelte';

type Screen =
  | 'home'
  | 'opponents'
  | 'setup2p'
  | 'play'
  | 'levels'
  | 'profile'
  | 'scoreboard'
  | 'themes'
  | 'achievements'
  | 'settings'
  | 'tutorial';

let screen: Screen = $state('home');
let oppTab: 'pick' | 'wheel' = $state('pick');
let scoreTab: 'me' | 'history' = $state('me');
let game: GameController | null = $state(null);
let saved: SaveRecord | null = $state(null);
let online = $state(typeof navigator === 'undefined' ? true : navigator.onLine);
let intro: { id: CharacterId; via: NonNullable<MatchSetup['via']> } | null = $state(null);
let needRefresh = $state(false);
let offlineReady = $state(false);
let updateSW: ((reload?: boolean) => Promise<void>) | null = null;
let welcomeName = $state('');
let welcomeAvatar = $state('p1');

let ai: AiClient | null = null;
const getAi = () => (ai ??= new AiClient());
const recorded = new WeakSet<GameController>();

const profile = $derived(progress.profile);
const showWelcome = $derived(progress.loaded && !profile.welcomed && screen === 'home');

onMount(() => {
  void requestPersistence();
  void loadProgress();
  void loadGame().then((r) => (saved = r));
  updateSW = registerSW({
    onNeedRefresh: () => (needRefresh = true),
    onOfflineReady: () => {
      offlineReady = true;
      setTimeout(() => (offlineReady = false), 4000);
    },
  });
  const up = () => (online = true);
  const down = () => (online = false);
  const firstTouch = () => {
    unlockAudio();
    if (settings.music > 0 && !settings.muted) startMusic();
  };
  addEventListener('online', up);
  addEventListener('offline', down);
  addEventListener('pointerdown', firstTouch, { once: true });
  return () => {
    removeEventListener('online', up);
    removeEventListener('offline', down);
    stopMusic();
  };
});

// Tema → pemboleh ubah CSS global.
$effect(() => {
  const th = themeById(profile.theme);
  const root = document.documentElement;
  for (const [k, v] of Object.entries(th.vars)) root.style.setProperty(k, v);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', th.vars['--page-b']);
});

// Audio mengikut tetapan.
$effect(() => {
  setVolumes({
    master: settings.master,
    music: settings.music,
    sfx: settings.sfx,
    muted: settings.muted,
  });
});

function onSettled(setup: MatchSetup, state: GameState, ctrl: GameController) {
  if (state.phase !== 'gameOver') {
    void saveGame(setup, state);
    return;
  }
  saved = null;
  void clearSave();
  if (recorded.has(ctrl)) return;
  recorded.add(ctrl);
  const r = recordMatch({
    setup,
    state,
    stats: ctrl.stats,
    durationMs: Date.now() - ctrl.startedAt,
    via: setup.via,
  });
  if (setup.mode === 'ai') {
    if (state.winner === 0) {
      sfx('win');
      celebrate(r.bossDefeated);
      setExpr(0, 'win', 0);
      setExpr(1, 'lose', 0);
      say(ctrl, 1, 'aiLose', true);
    } else if (state.winner === 1) {
      sfx('lose');
      setExpr(0, 'sad', 0);
      setExpr(1, 'win', 0);
      say(ctrl, 1, 'aiWin', true);
    } else sfx('extra');
  } else {
    sfx('win');
    celebrate();
    if (state.winner !== 'draw' && state.winner !== null) setExpr(state.winner, 'win', 0);
  }
}

function begin(setup: MatchSetup, state?: SaveRecord['state']) {
  resetFeedback();
  const g = new GameController(
    setup,
    {
      ai: setup.mode === 'ai' ? getAi() : undefined,
      speed: settings.speed,
      onSettled,
      onEvent: onGameEvent,
      onAi,
    },
    state,
  );
  game = g;
  screen = 'play';
  if (setup.mode === 'ai' && !state) setTimeout(() => say(g, 1, 'intro', true), 500);
  if (import.meta.env.DEV) (window as unknown as { __game: unknown }).__game = g;
}

function startAi(id: CharacterId, rules: RulesId, via: NonNullable<MatchSetup['via']>) {
  intro = null;
  const c = CHARACTERS.find((x) => x.id === id);
  if (!c) return;
  begin({
    mode: 'ai',
    rules,
    via,
    players: [
      { name: profile.name, kind: 'human', avatar: profile.avatar },
      { name: c.name, kind: 'ai', character: id },
    ],
  });
}

function openIntro(id: CharacterId, via: NonNullable<MatchSetup['via']>) {
  intro = { id, via };
}

function nextChallenge(): CharacterId {
  const next = CHARACTERS.find(
    (c) => isCharUnlocked(profile, c.id) && charWins(profile, c.id) === 0,
  );
  return next?.id ?? 'intan';
}

function go(to: HomeTarget) {
  switch (to) {
    case 'play':
      if (!profile.tutorialDone) screen = 'tutorial';
      else openIntro(nextChallenge(), 'level');
      break;
    case 'ai':
      oppTab = 'pick';
      screen = 'opponents';
      break;
    case 'wheel':
      oppTab = 'wheel';
      screen = 'opponents';
      break;
    case '2p':
      screen = 'setup2p';
      break;
    case 'scoreboard':
      scoreTab = 'me';
      screen = 'scoreboard';
      break;
    default:
      screen = to;
  }
}

function home() {
  game = null;
  screen = 'home';
  resetFeedback();
  void loadGame().then((r) => (saved = r));
}

function restart() {
  if (!game) return;
  const setup = game.setup;
  game = null;
  queueMicrotask(() => begin(setup));
}

function finishWelcome(tutorial: boolean) {
  profile.name = welcomeName.trim().slice(0, 16) || 'Pemain';
  profile.avatar = welcomeAvatar;
  profile.welcomed = true;
  persist();
  sfx('extra');
  if (tutorial) screen = 'tutorial';
}
</script>

{#if !online}
  <div class="banner" transition:fade>📴 Luar talian — semua ciri masih berfungsi</div>
{:else if offlineReady}
  <div class="banner ok" transition:fade>✅ Sedia untuk dimainkan tanpa internet</div>
{/if}
{#if needRefresh && screen !== 'play'}
  <div class="update card" transition:fade>
    <span>🆕 Versi baharu tersedia. Data anda selamat.</span>
    <button class="btn" onclick={() => updateSW?.(true)}>Kemas Kini</button>
    <button class="btn ghost" onclick={() => (needRefresh = false)}>Nanti</button>
  </div>
{/if}

{#key screen + (game ? game.startedAt : '')}
  <div class="screen" in:fade={{ duration: 180 }}>
    {#if screen === 'home'}
      <Home canResume={!!saved} onresume={() => saved && begin(saved.setup, saved.state)} ongo={go} />
    {:else if screen === 'opponents'}
      <Opponents initialTab={oppTab} onchoose={(id, via) => openIntro(id, via)} onback={home} />
    {:else if screen === 'setup2p'}
      <Setup2p onstart={(s) => begin(s)} onback={home} />
    {:else if screen === 'levels'}
      <Levels onback={home} ontutorial={() => (screen = 'tutorial')} onchallenge={(id) => openIntro(id, 'level')} />
    {:else if screen === 'profile'}
      <Profile onback={home} onhistory={() => { scoreTab = 'history'; screen = 'scoreboard'; }} />
    {:else if screen === 'scoreboard'}
      <Scoreboard onback={home} initialTab={scoreTab} />
    {:else if screen === 'themes'}
      <Themes onback={home} />
    {:else if screen === 'achievements'}
      <Achievements onback={home} />
    {:else if screen === 'settings'}
      <Settings onback={home} ontutorial={() => (screen = 'tutorial')} />
    {:else if screen === 'tutorial'}
      <Tutorial onfinish={home} onpractice={() => startAi('nurul', 'quick', 'level')} />
    {:else if screen === 'play' && game}
      <Play {game} onexit={home} onrestart={restart} />
    {/if}
  </div>
{/key}

{#if intro}
  <CharIntro id={intro.id} onstart={(rules) => intro && startAi(intro.id, rules, intro.via)} oncancel={() => (intro = null)} />
{/if}

{#if screen !== 'play' && !intro}
  <RewardPopups onTheme={persist} />
{/if}

<Modal open={showWelcome} title="Selamat Datang!" icon="🌹">
  <p>Selamat datang ke <b>CONGKAK LEGEND</b> — permainan congkak tradisional daripada <b>MAWAR IKHLAS DIGITAL</b>. Siapa nama anda?</p>
  <input class="wname" bind:value={welcomeName} maxlength="16" placeholder="Nama anda" aria-label="Nama anda" />
  <div class="wav" role="radiogroup" aria-label="Pilih avatar">
    {#each PLAYER_AVATARS as a (a.id)}
      <button class="av" class:on={welcomeAvatar === a.id} role="radio" aria-checked={welcomeAvatar === a.id} aria-label={a.label} onclick={() => (welcomeAvatar = a.id)}>
        <Avatar look={a.look} size={46} />
      </button>
    {/each}
  </div>
  {#snippet actions()}
    <button class="btn" onclick={() => finishWelcome(true)}>Mula Tutorial</button>
    <button class="btn secondary" onclick={() => finishWelcome(false)}>Langkau</button>
  {/snippet}
</Modal>

<style>
  .banner {
    position: fixed;
    top: 8px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 60;
    padding: 6px 14px;
    border-radius: 999px;
    background: #3a2c58;
    font-size: 0.85rem;
    box-shadow: 0 6px 16px rgb(0 0 0 / 0.4);
    white-space: nowrap;
  }
  .banner.ok {
    background: #1f6f52;
  }
  .update {
    position: fixed;
    left: 50%;
    bottom: 12px;
    transform: translateX(-50%);
    z-index: 60;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    justify-content: center;
    padding: 10px 14px;
    width: min(520px, calc(100% - 32px));
    background: #2b2045;
  }
  .wname {
    width: 100%;
    font: inherit;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid rgb(255 255 255 / 0.2);
    background: rgb(0 0 0 / 0.25);
    color: var(--krim);
    margin-top: 6px;
  }
  .wav {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    margin-top: 12px;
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
</style>
