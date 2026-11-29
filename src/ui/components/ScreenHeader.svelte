<script lang="ts">
import { ArrowLeft } from '@lucide/svelte';
import type { Snippet } from 'svelte';
import { sfx } from '../../services/audio';

let { title, onback, right }: { title: string; onback: () => void; right?: Snippet } = $props();
</script>

<header class="sh">
  <button class="btn ghost" onclick={() => { sfx('click'); onback(); }} aria-label="Kembali"><ArrowLeft size={20} /></button>
  <h2>{title}</h2>
  <div class="right">{@render right?.()}</div>
</header>

<style>
  .sh {
    display: grid;
    grid-template-columns: 52px 1fr 52px;
    align-items: center;
    text-align: center;
    gap: 8px;
  }
  h2 {
    color: var(--accent, var(--emas));
    font-size: clamp(1.4rem, 5vw, 1.8rem);
  }
  .right {
    display: flex;
    justify-content: flex-end;
  }
</style>
