<script lang="ts">
import { Bot, Play, Users } from '@lucide/svelte';
import { t } from '../../i18n/ms';

interface Props {
  canResume: boolean;
  onresume: () => void;
  onai: () => void;
  on2p: () => void;
}
let { canResume, onresume, onai, on2p }: Props = $props();
</script>

<main class="home">
  <div class="logo">
    <img src="/icon.svg" alt="" width="132" height="132" />
    <h1>CONGKAK <span>LEGEND</span></h1>
    <p class="tag">Permainan tradisional, cabaran moden</p>
  </div>

  <nav class="menu">
    {#if canResume}
      <button class="btn pink big" onclick={onresume}><Play size={22} /> {t.menu.resume}</button>
    {/if}
    <button class="btn big" onclick={onai}><Bot size={22} /> {t.menu.vsAi}</button>
    <button class="btn secondary big" onclick={on2p}><Users size={22} /> {t.menu.twoPlayer}</button>
  </nav>

  <footer>oleh <strong>{t.brand}</strong></footer>
</main>

<style>
  .home {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 32px;
    padding: 24px 16px;
    text-align: center;
  }
  .logo img {
    filter: drop-shadow(0 10px 24px rgb(0 0 0 / 0.5));
  }
  h1 {
    font-size: clamp(2.2rem, 9vw, 3.4rem);
    font-weight: 800;
    letter-spacing: 0.04em;
    color: var(--krim);
    text-shadow: 0 4px 0 var(--kayu-gelap), 0 8px 20px rgb(0 0 0 / 0.5);
  }
  h1 span {
    color: var(--emas);
  }
  .tag {
    margin: 6px 0 0;
    opacity: 0.75;
  }
  .menu {
    display: grid;
    gap: 14px;
    width: min(340px, 100%);
  }
  .big {
    min-height: 58px;
    font-size: 1.2rem;
  }
  footer {
    font-size: 0.85rem;
    opacity: 0.7;
  }
  footer strong {
    color: var(--mawar);
    letter-spacing: 0.05em;
  }
</style>
