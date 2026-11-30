<script lang="ts">
import {
  Award,
  BarChart3,
  Bot,
  Disc3,
  Map as MapIcon,
  Palette,
  Play,
  Settings,
  User,
  Users,
} from '@lucide/svelte';
import { playerLook } from '../../data/avatars';
import { missionsFor, todayKey } from '../../data/missions';
import { progress } from '../../game/progress.svelte';
import { levelInfo } from '../../game/progression';
import type { HomeTarget } from '../../game/types';
import { sfx } from '../../services/audio';
import Avatar from '../components/Avatar.svelte';

interface Props {
  canResume: boolean;
  onresume: () => void;
  ongo: (to: HomeTarget) => void;
}
let { canResume, onresume, ongo }: Props = $props();

const p = $derived(progress.profile);
const lv = $derived(levelInfo(p.xp));
const today = todayKey();
const missions = missionsFor(today);
const claimed = $derived(p.missions.date === today ? p.missions.claimed.length : 0);

const TILES: [HomeTarget, string, typeof Bot][] = [
  ['ai', 'Lawan AI', Bot],
  ['2p', 'Dua Pemain', Users],
  ['wheel', 'Roda Bertuah', Disc3],
  ['levels', 'Level & Cabaran', MapIcon],
  ['profile', 'Profil', User],
  ['scoreboard', 'Scoreboard', BarChart3],
  ['themes', 'Koleksi Tema', Palette],
  ['achievements', 'Pencapaian', Award],
];
const go = (to: HomeTarget) => {
  sfx('click');
  ongo(to);
};
</script>

<main class="home">
  <header class="top">
    <button class="me card" onclick={() => go('profile')} aria-label="Profil {p.name}, Level {lv.level}">
      <Avatar look={playerLook(p.avatar)} size={46} expression="happy" />
      <span class="meinfo">
        <b>{p.name}</b>
        <span class="lvrow">Lv {lv.level}<span class="xp"><span style:width="{(100 * lv.into) / lv.need}%"></span></span></span>
      </span>
    </button>
    <div class="pts card" title="Mata ganjaran">💰 {p.points}</div>
    <button class="btn ghost" onclick={() => go('settings')} aria-label="Tetapan"><Settings size={22} /></button>
  </header>

  <div class="logo">
    <img src="{import.meta.env.BASE_URL}icon.svg" alt="" width="104" height="104" />
    <h1>CONGKAK <span>LEGEND</span></h1>
  </div>

  <div class="main-actions">
    {#if canResume}
      <button class="btn pink big" onclick={() => { sfx('click'); onresume(); }}><Play size={22} /> Sambung Permainan</button>
    {/if}
    <button class="btn big" onclick={() => go('play')}><Play size={22} /> Main Sekarang</button>
  </div>

  <nav class="tiles" aria-label="Menu utama">
    {#each TILES as [id, label, Icon] (id)}
      <button class="tile card" onclick={() => go(id)}>
        <Icon size={28} />
        <span>{label}</span>
      </button>
    {/each}
  </nav>

  <button class="missions card" onclick={() => go('achievements')}>
    <span>📅 Misi harian: <b>{claimed}/{missions.length}</b> selesai</span>
    <small>{missions.map((m) => m.text).join(' · ')}</small>
  </button>

  <footer>oleh <strong>MAWAR IKHLAS DIGITAL</strong></footer>
</main>

<style>
  .home {
    max-width: 560px;
    margin: 0 auto;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 14px 16px 24px;
  }
  .top {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .me {
    flex: 1;
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 6px 12px 6px 6px;
    border-radius: 999px;
    text-align: left;
    min-width: 0;
  }
  .meinfo {
    display: grid;
    min-width: 0;
  }
  .meinfo b {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .lvrow {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 0.8rem;
    color: var(--emas);
    font-weight: 800;
  }
  .xp {
    flex: 1;
    height: 7px;
    min-width: 60px;
    border-radius: 999px;
    background: rgb(0 0 0 / 0.35);
    overflow: hidden;
  }
  .xp span {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, var(--emas), var(--mawar));
  }
  .pts {
    padding: 10px 12px;
    border-radius: 999px;
    font-weight: 800;
    white-space: nowrap;
  }
  .logo {
    text-align: center;
  }
  .logo img {
    filter: drop-shadow(0 10px 24px rgb(0 0 0 / 0.5));
  }
  h1 {
    font-size: clamp(2rem, 9vw, 3rem);
    font-weight: 800;
    letter-spacing: 0.04em;
    text-shadow:
      0 4px 0 var(--kayu-gelap),
      0 8px 20px rgb(0 0 0 / 0.5);
  }
  h1 span {
    color: var(--emas);
  }
  .main-actions {
    display: grid;
    gap: 10px;
  }
  .big {
    min-height: 60px;
    font-size: 1.25rem;
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
  }
  .tile {
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 14px 4px;
    font-weight: 700;
    font-size: 0.8rem;
    text-align: center;
    transition: transform 0.1s;
  }
  .tile:active {
    transform: scale(0.96);
  }
  .tile :global(svg) {
    color: var(--emas);
  }
  .missions {
    display: grid;
    gap: 4px;
    padding: 12px 14px;
    text-align: left;
  }
  .missions small {
    opacity: 0.7;
  }
  footer {
    margin-top: auto;
    text-align: center;
    font-size: 0.85rem;
    opacity: 0.7;
  }
  footer strong {
    color: var(--mawar);
    letter-spacing: 0.05em;
  }
  @media (max-width: 380px) {
    .tiles {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>
