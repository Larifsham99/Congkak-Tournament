<script lang="ts">
import type { Snippet } from 'svelte';
import { fade, scale } from 'svelte/transition';

interface Props {
  open: boolean;
  title: string;
  icon?: string;
  /** Boleh ditutup dengan Esc / klik latar (tidak untuk keputusan wajib). */
  onclose?: () => void;
  children?: Snippet;
  actions?: Snippet;
}
let { open, title, icon, onclose, children, actions }: Props = $props();

function onkey(e: KeyboardEvent) {
  if (open && e.key === 'Escape' && onclose) onclose();
}
</script>

<svelte:window onkeydown={onkey} />

{#if open}
  <div class="backdrop" transition:fade={{ duration: 150 }}>
    <button class="scrim" aria-label="Tutup" tabindex="-1" onclick={() => onclose?.()}></button>
    <div
      class="modal card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      transition:scale={{ duration: 200, start: 0.9 }}
    >
      {#if icon}<div class="icon" aria-hidden="true">{icon}</div>{/if}
      <h2 id="modal-title">{title}</h2>
      <div class="body">{@render children?.()}</div>
      {#if actions}<div class="actions">{@render actions()}</div>{/if}
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: grid;
    place-items: center;
    padding: 16px;
  }
  .scrim {
    position: absolute;
    inset: 0;
    border: 0;
    background: rgb(10 6 20 / 0.7);
    backdrop-filter: blur(3px);
    cursor: default;
  }
  .modal {
    position: relative;
    width: min(420px, 100%);
    padding: 24px 20px 20px;
    text-align: center;
    background: linear-gradient(180deg, #3a2c58, #251b3c);
  }
  .icon {
    font-size: 2.6rem;
    margin-top: -4px;
  }
  h2 {
    color: var(--emas);
    font-size: 1.6rem;
    margin-top: 4px;
  }
  .body {
    margin: 10px 0 18px;
    opacity: 0.92;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    justify-content: center;
  }
</style>
