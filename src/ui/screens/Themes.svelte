<script lang="ts">
import { Check, Lock } from '@lucide/svelte';
import { achievementById } from '../../data/achievements';
import { characterById } from '../../data/characters';
import { THEMES, unlockText } from '../../data/themes';
import { persist, progress } from '../../game/progress.svelte';
import { isThemeUnlocked } from '../../game/progression';
import { sfx } from '../../services/audio';
import ScreenHeader from '../components/ScreenHeader.svelte';

let { onback }: { onback: () => void } = $props();
const p = $derived(progress.profile);

function choose(id: string) {
  p.theme = id;
  persist();
  sfx('extra');
}
const cname = (id: string) => characterById(id as never)?.name ?? id;
const bname = (id: string) => achievementById(id)?.title ?? id;
</script>

<main class="scr">
  <ScreenHeader title="Koleksi Tema" {onback} />
  <ul class="grid">
    {#each THEMES as t (t.id)}
      {@const open = isThemeUnlocked(p, t)}
      <li class="card th" class:on={p.theme === t.id} class:locked={!open}>
        <div class="preview" style={Object.entries(t.vars).map(([k, v]) => `${k}:${v}`).join(';')}>
          <div class="mini">
            {#each Array(6) as _, i (i)}
              <span class="hole">
                {#each Array(3) as __, j (j)}<i style:background={t.seeds[(i + j) % t.seeds.length]}></i>{/each}
              </span>
            {/each}
          </div>
          {#if t.ornament}<span class="orn">{t.ornament}</span>{/if}
        </div>
        <div class="txt">
          <strong>{t.name}</strong>
          <small>{t.desc}</small>
        </div>
        {#if p.theme === t.id}
          <span class="btn ghost sel"><Check size={18} /> Digunakan</span>
        {:else if open}
          <button class="btn" onclick={() => choose(t.id)}>Guna</button>
        {:else}
          <span class="lock"><Lock size={16} /> {unlockText(t.unlock, cname, bname)}</span>
        {/if}
      </li>
    {/each}
  </ul>
</main>

<style>
  .scr {
    grid-template-columns: minmax(0, 1fr);
    max-width: 880px;
    margin: 0 auto;
    padding: 16px 16px 40px;
    display: grid;
    gap: 14px;
  }
  .grid {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 12px;
  }
  .th {
    display: grid;
    gap: 10px;
    padding: 12px;
  }
  .th.on {
    border-color: var(--emas);
    box-shadow: 0 0 0 2px var(--emas);
  }
  .locked .preview {
    filter: saturate(0.85) brightness(0.8);
  }
  .locked .preview::after {
    content: '🔒';
    position: absolute;
    left: 10px;
    top: 6px;
    font-size: 1.1rem;
  }
  .preview {
    position: relative;
    padding: 18px 12px;
    border-radius: 14px;
    background: linear-gradient(180deg, var(--page-a), var(--page-b));
  }
  .mini {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 6px;
    padding: 12px;
    border-radius: 40px;
    background: var(--board-bg);
  }
  .hole {
    position: relative;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--well-bg);
    box-shadow: 0 0 0 1.5px var(--rim);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1px;
  }
  .hole i {
    width: 22%;
    height: 22%;
    border-radius: 50%;
  }
  .orn {
    position: absolute;
    top: 2px;
    right: 8px;
    font-size: 1.3rem;
  }
  .txt {
    display: grid;
  }
  small {
    opacity: 0.75;
  }
  .lock {
    display: flex;
    gap: 6px;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    padding: 10px;
    border-radius: 12px;
    background: rgb(0 0 0 / 0.25);
    text-align: center;
  }
  .sel {
    cursor: default;
  }
</style>
