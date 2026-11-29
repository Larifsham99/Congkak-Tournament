<script lang="ts">
import { onMount } from 'svelte';
import { fade } from 'svelte/transition';
import { AiClient } from './ai/client';
import { GameController } from './game/controller.svelte';
import { clearSave, loadGame, type SaveRecord, saveGame } from './game/save';
import { settings } from './game/settings.svelte';
import type { MatchSetup } from './game/types';
import { t } from './i18n/ms';
import { requestPersistence } from './services/db';
import Home from './ui/screens/Home.svelte';
import Play from './ui/screens/Play.svelte';
import Setup2p from './ui/screens/Setup2p.svelte';
import SetupAi from './ui/screens/SetupAi.svelte';

type Screen = 'home' | 'setupAi' | 'setup2p' | 'play';
let screen: Screen = $state('home');
let game: GameController | null = $state(null);
let saved: SaveRecord | null = $state(null);
let online = $state(typeof navigator === 'undefined' ? true : navigator.onLine);
let playerName = $state('');

let ai: AiClient | null = null;
const getAi = () => (ai ??= new AiClient());

onMount(() => {
  void requestPersistence();
  void loadGame().then((r) => (saved = r));
  const up = () => (online = true);
  const down = () => (online = false);
  addEventListener('online', up);
  addEventListener('offline', down);
  return () => {
    removeEventListener('online', up);
    removeEventListener('offline', down);
  };
});

function onSettled(setup: MatchSetup, state: import('./engine/rules').GameState) {
  if (state.phase === 'gameOver') {
    saved = null;
    void clearSave();
  } else {
    void saveGame(setup, state);
  }
}

function begin(setup: MatchSetup, state?: SaveRecord['state']) {
  if (setup.mode === 'ai') playerName = setup.players[0].name;
  game = new GameController(
    setup,
    { ai: setup.mode === 'ai' ? getAi() : undefined, speed: settings.speed, onSettled },
    state,
  );
  screen = 'play';
  // Untuk ujian automatik/nyahpepijat sahaja (tidak wujud dalam build produksi).
  if (import.meta.env.DEV) (window as unknown as { __game: unknown }).__game = game;
}

function exitToHome() {
  game = null;
  screen = 'home';
  void loadGame().then((r) => (saved = r));
}

function restart() {
  if (!game) return;
  const setup = game.setup;
  game = null;
  // Biar komponen Play lama dimusnahkan sebelum permainan baharu bermula.
  queueMicrotask(() => begin(setup));
}
</script>

{#if !online}
  <div class="offline" transition:fade>📴 {t.status.offline} — semua ciri masih berfungsi</div>
{/if}

{#key screen + (game ? game.startedAt : '')}
  <div class="screen" in:fade={{ duration: 180 }}>
    {#if screen === 'home'}
      <Home
        canResume={!!saved}
        onresume={() => saved && begin(saved.setup, saved.state)}
        onai={() => (screen = 'setupAi')}
        on2p={() => (screen = 'setup2p')}
      />
    {:else if screen === 'setupAi'}
      <SetupAi {playerName} onstart={(s) => begin(s)} onback={() => (screen = 'home')} />
    {:else if screen === 'setup2p'}
      <Setup2p onstart={(s) => begin(s)} onback={() => (screen = 'home')} />
    {:else if screen === 'play' && game}
      <Play {game} onexit={exitToHome} onrestart={restart} />
    {/if}
  </div>
{/key}

<style>
  .offline {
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
</style>
