<script lang="ts">
/** Satu lubang atau rumah: buah, bilangan, sorotan & penanda genggaman. */
interface Props {
  count: number;
  house?: boolean;
  burnt?: boolean;
  selectable?: boolean;
  picked?: boolean;
  last?: boolean;
  /** Genggaman pemain di lubang ini (bilangan buah dalam tangan). */
  hand?: { count: number; player: 0 | 1 } | null;
  label: string;
  /** Palet buah tema. */
  palette?: string[];
  onclick?: () => void;
}
let {
  count,
  house = false,
  burnt = false,
  selectable = false,
  picked = false,
  last = false,
  hand = null,
  label,
  palette = ['#f4ead4', '#e9d3a8', '#d9b98a', '#f7e3bd', '#cfa774'],
  onclick,
}: Props = $props();

const GOLDEN = 2.39996;
const max = $derived(house ? 40 : 16);
const seeds = $derived(
  Array.from({ length: Math.min(count, max) }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / max) * (house ? 40 : 34);
    const a = i * GOLDEN;
    return {
      x: 50 + r * Math.cos(a) * (house ? 0.75 : 1),
      y: 50 + r * Math.sin(a) * (house ? 1.15 : 1),
      c: palette[(i * 7) % palette.length],
    };
  }),
);
</script>

<button
  class="pit"
  class:house
  class:burnt
  class:selectable
  class:picked
  class:last
  disabled={!selectable}
  aria-label={label}
  {onclick}
>
  <span class="well">
    {#each seeds as s, i (i)}
      <span class="seed" style:left="{s.x}%" style:top="{s.y}%" style:--s={s.c}></span>
    {/each}
    {#if burnt}<span class="burnt-mark" aria-hidden="true">🔥</span>{/if}
  </span>
  <span class="count">{burnt ? '–' : count}</span>
  {#if hand}
    <span class="hand p{hand.player}" aria-hidden="true">✋{hand.count}</span>
  {/if}
</button>

<style>
  .pit {
    position: relative;
    display: block;
    width: var(--hole);
    height: var(--hole);
    padding: 0;
    border: 0;
    background: none;
    cursor: default;
  }
  .pit.house {
    height: calc(var(--hole) * 2.2);
  }
  .well {
    position: absolute;
    inset: 6%;
    border-radius: 50%;
    background: var(--well-bg, radial-gradient(circle at 50% 35%, #2d170a, #4a2814 60%, #6b3d1f));
    box-shadow:
      inset 0 6px 10px rgb(0 0 0 / 0.65),
      0 0 0 1.5px var(--rim, rgb(255 255 255 / 0.18));
    transition: box-shadow 0.2s, transform 0.15s;
  }
  .house .well {
    border-radius: 45% / 30%;
  }
  .seed {
    position: absolute;
    width: 18%;
    height: 14%;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    background: radial-gradient(circle at 35% 30%, #fff, var(--s) 55%, color-mix(in srgb, var(--s) 70%, black));
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.6);
  }
  .house .seed {
    width: 16%;
    height: 6.5%;
  }
  .count {
    position: absolute;
    left: 50%;
    bottom: -2px;
    transform: translate(-50%, 50%);
    min-width: 26px;
    padding: 0 6px;
    border-radius: 999px;
    background: var(--kayu-gelap);
    border: 1px solid rgb(255 255 255 / 0.15);
    font-family: var(--font-title);
    font-weight: 800;
    font-size: calc(var(--hole) * 0.24);
    line-height: 1.35;
    color: var(--krim);
    z-index: 2;
  }
  .house .count {
    font-size: calc(var(--hole) * 0.32);
    background: var(--emas-gelap);
    color: #2a1705;
  }
  .selectable {
    cursor: pointer;
  }
  .selectable .well {
    box-shadow: inset 0 6px 10px rgb(0 0 0 / 0.6), 0 0 0 3px var(--emas), 0 0 16px 3px rgb(242 181 68 / 0.55);
    animation: pulse 1.4s ease-in-out infinite;
  }
  .selectable:hover .well,
  .selectable:focus-visible .well {
    transform: scale(1.06);
  }
  .picked .well {
    box-shadow: inset 0 6px 10px rgb(0 0 0 / 0.6), 0 0 0 4px var(--pandan), 0 0 18px 4px rgb(47 163 122 / 0.7);
    animation: none;
  }
  .last .well {
    box-shadow: inset 0 6px 10px rgb(0 0 0 / 0.6), 0 0 0 2px rgb(255 255 255 / 0.65);
  }
  .burnt .well {
    background: radial-gradient(circle, #1a1a1a, #2b2b2b);
    opacity: 0.7;
  }
  .burnt-mark {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: calc(var(--hole) * 0.35);
    opacity: 0.7;
  }
  .hand {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    padding: 1px 7px;
    border-radius: 999px;
    font-weight: 800;
    font-size: calc(var(--hole) * 0.22);
    color: #2a1705;
    z-index: 3;
    white-space: nowrap;
    box-shadow: 0 2px 6px rgb(0 0 0 / 0.4);
  }
  .hand.p0 {
    background: var(--p0);
  }
  .hand.p1 {
    background: var(--p1);
  }
  @keyframes pulse {
    50% {
      box-shadow: inset 0 6px 10px rgb(0 0 0 / 0.6), 0 0 0 3px var(--emas), 0 0 4px 1px rgb(242 181 68 / 0.3);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .selectable .well {
      animation: none;
    }
  }
</style>
