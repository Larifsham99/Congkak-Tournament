<script lang="ts">
/** Pop-up ganjaran berbaris: level, karakter, tema, lencana. */

import { achievementById } from '../../data/achievements';
import { CHARACTER_LOOKS } from '../../data/avatars';
import { characterById } from '../../data/characters';
import { themeById } from '../../data/themes';
import { progress } from '../../game/progress.svelte';
import { sfx } from '../../services/audio';
import { celebrate } from '../lib/fx';
import Avatar from './Avatar.svelte';
import Modal from './Modal.svelte';

let { onTheme }: { onTheme?: () => void } = $props();

const item = $derived(progress.queue[0]);
let lastShown: unknown = null;

$effect(() => {
  if (item && item !== lastShown) {
    lastShown = item;
    sfx('achievement');
    if (item.kind === 'level' || item.kind === 'char') celebrate();
  }
});

function next() {
  sfx('click');
  progress.queue.shift();
}

const view = $derived.by(() => {
  if (!item) return null;
  switch (item.kind) {
    case 'level':
      return {
        icon: '⬆️',
        title: `Naik ke Level ${item.level}!`,
        desc: 'Teruskan bermain untuk membuka lebih banyak ganjaran.',
      };
    case 'char': {
      const c = characterById(item.id);
      return {
        icon: '🔓',
        title: 'Cabaran Baharu Dibuka!',
        desc: `${c.name} — ${c.title} kini boleh dicabar.`,
      };
    }
    case 'theme': {
      const t = themeById(item.id);
      return { icon: '🎨', title: 'Tema Dibuka!', desc: `${t.name}: ${t.desc}` };
    }
    case 'badge': {
      const a = achievementById(item.id);
      return {
        icon: a?.icon ?? '🏅',
        title: 'Pencapaian Dibuka!',
        desc: `${a?.title}: ${a?.desc}`,
      };
    }
  }
});
</script>

<Modal open={!!view} title={view?.title ?? ''} icon={view?.icon}>
  {#if item?.kind === 'char'}
    <div class="center"><Avatar look={CHARACTER_LOOKS[item.id]} expression="happy" size={88} boss={characterById(item.id).boss} /></div>
  {/if}
  <p>{view?.desc}</p>
  {#snippet actions()}
    {#if item?.kind === 'theme' && onTheme}
      <button class="btn secondary" onclick={() => { progress.profile.theme = (item as { id: string }).id; next(); onTheme?.(); }}>Guna Sekarang</button>
    {/if}
    <button class="btn" onclick={next}>Hebat!</button>
  {/snippet}
</Modal>

<style>
  .center {
    display: flex;
    justify-content: center;
  }
</style>
