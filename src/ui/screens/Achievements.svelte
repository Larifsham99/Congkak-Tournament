<script lang="ts">
import { ACHIEVEMENTS } from '../../data/achievements';
import { MISSION_REWARD, missionsFor, todayKey } from '../../data/missions';
import { progress } from '../../game/progress.svelte';
import ScreenHeader from '../components/ScreenHeader.svelte';

let { onback }: { onback: () => void } = $props();
const p = $derived(progress.profile);
const today = todayKey();
const mprog = $derived(
  p.missions.date === today ? p.missions : { date: today, progress: {}, claimed: [] as string[] },
);
</script>

<main class="scr">
  <ScreenHeader title="Pencapaian" {onback} />

  <section class="card box">
    <h3>📅 Misi Harian</h3>
    <ul class="missions">
      {#each missionsFor(today) as m (m.id)}
        {@const val = Math.min(m.target, (mprog.progress as Record<string, number>)[m.stat] ?? 0)}
        {@const done = mprog.claimed.includes(m.id)}
        <li class:done>
          <span>{done ? '✅' : '⬜'} {m.text}</span>
          <span class="bar"><span style:width="{(100 * val) / m.target}%"></span></span>
          <small>{val}/{m.target}</small>
        </li>
      {/each}
    </ul>
    <small>Ganjaran setiap misi: +{MISSION_REWARD.xp} XP, +{MISSION_REWARD.points} mata. Misi baharu setiap hari.</small>
  </section>

  <h3>🏅 Lencana ({p.badges.length}/{ACHIEVEMENTS.length})</h3>
  <ul class="grid">
    {#each ACHIEVEMENTS as a (a.id)}
      {@const got = p.badges.includes(a.id)}
      <li class="card badge" class:got>
        <span class="icon" aria-hidden="true">{got ? a.icon : '🔒'}</span>
        <strong>{a.title}</strong>
        <small>{a.desc}</small>
      </li>
    {/each}
  </ul>
</main>

<style>
  .scr {
    grid-template-columns: minmax(0, 1fr);
    max-width: 820px;
    margin: 0 auto;
    padding: 16px 16px 40px;
    display: grid;
    gap: 14px;
  }
  h3 {
    color: var(--emas);
    font-size: 1.2rem;
    margin-bottom: 8px;
  }
  .box {
    padding: 14px;
  }
  .missions {
    list-style: none;
    padding: 0;
    margin: 0 0 8px;
    display: grid;
    gap: 10px;
  }
  .missions li {
    display: grid;
    grid-template-columns: 1fr 90px 40px;
    gap: 10px;
    align-items: center;
  }
  .missions .done {
    opacity: 0.7;
  }
  .bar {
    height: 8px;
    border-radius: 999px;
    background: rgb(0 0 0 / 0.35);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--pandan);
  }
  small {
    opacity: 0.75;
  }
  .grid {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    gap: 10px;
  }
  .badge {
    display: grid;
    justify-items: center;
    text-align: center;
    gap: 2px;
    padding: 14px 10px;
    opacity: 0.55;
  }
  .badge.got {
    opacity: 1;
    border-color: rgb(242 181 68 / 0.6);
  }
  .icon {
    font-size: 2.2rem;
  }
</style>
