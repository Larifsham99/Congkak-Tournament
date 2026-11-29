<script lang="ts">
/**
 * Roda Bertuah. Keputusan ditentukan DAHULU dengan RNG kriptografi (secureInt),
 * kemudian animasi berputar dan mendarat tepat pada segmen itu.
 */
import type { CharacterId } from '../../ai/personalities';
import { CHARACTER_LOOKS } from '../../data/avatars';
import { characterById } from '../../data/characters';
import { settings } from '../../game/settings.svelte';
import { sfx } from '../../services/audio';
import { secureInt } from '../../services/rng';
import Avatar from './Avatar.svelte';

interface Props {
  ids: CharacterId[];
  onresult: (id: CharacterId) => void;
}
let { ids, onresult }: Props = $props();

let angle = $state(0);
let spinning = $state(false);
const seg = $derived(360 / Math.max(1, ids.length));

/** Laluan SVG bagi segmen i (0° = atas, ikut jam). */
function arc(i: number): string {
  const a0 = ((i * seg - 90) * Math.PI) / 180;
  const a1 = (((i + 1) * seg - 90) * Math.PI) / 180;
  const r = 100;
  const large = seg > 180 ? 1 : 0;
  return `M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 ${large} 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`;
}
function labelPos(i: number) {
  const a = (((i + 0.5) * seg - 90) * Math.PI) / 180;
  const deg = (i + 0.5) * seg;
  // Teks jejari (dari pusat ke luar); separuh kiri dipusing supaya tidak terbalik.
  return { x: 60 * Math.cos(a), y: 60 * Math.sin(a), rot: deg <= 180 ? deg - 90 : deg + 90 };
}

const ease = (x: number) => 1 - (1 - x) ** 4;

export function spin(): void {
  if (spinning || ids.length === 0) return;
  const pick = secureInt(ids.length); // keputusan adil, sebelum animasi
  const jitter = (Math.random() - 0.5) * seg * 0.6; // hanya visual, kekal dalam segmen
  const base = ((angle % 360) + 360) % 360;
  const targetMod = (360 - (pick + 0.5) * seg + jitter + 360) % 360;
  const delta = 360 * 6 + ((targetMod - base + 360) % 360);
  const start = angle;
  const dur = settings.reducedEffects ? 800 : 4200;
  const t0 = performance.now();
  let lastSeg = Math.floor(start / seg);
  spinning = true;
  sfx('whoosh');
  const frame = (now: number) => {
    const k = Math.min(1, (now - t0) / dur);
    angle = start + delta * ease(k);
    const s = Math.floor(angle / seg);
    if (s !== lastSeg) {
      lastSeg = s;
      sfx('tick');
    }
    if (k < 1) requestAnimationFrame(frame);
    else {
      spinning = false;
      onresult(ids[pick]);
    }
  };
  requestAnimationFrame(frame);
}
</script>

<div class="wheel-wrap">
  <div class="pointer" aria-hidden="true">▼</div>
  <svg viewBox="-105 -105 210 210" class="wheel" style:transform="rotate({angle}deg)" role="img" aria-label="Roda Bertuah dengan {ids.length} karakter">
    {#each ids as id, i (id)}
      {@const c = characterById(id)}
      {@const lp = labelPos(i)}
      {#if ids.length === 1}
        <circle r="100" fill={c.color} />
      {:else}
        <path d={arc(i)} fill={c.color} stroke="#fff4e0" stroke-width="1.5" />
      {/if}
      <text x={lp.x} y={lp.y} transform="rotate({lp.rot} {lp.x} {lp.y})" text-anchor="middle" dominant-baseline="middle" class="lbl">
        {c.name.split(' ').at(-1)}
      </text>
    {/each}
    <circle r="16" fill="#2b2045" stroke="#f2b544" stroke-width="3" />
    <text y="1" text-anchor="middle" dominant-baseline="middle" font-size="14">🎡</text>
  </svg>
  <div class="faces" aria-hidden="true">
    {#each ids.slice(0, 8) as id (id)}<Avatar look={CHARACTER_LOOKS[id]} size={26} />{/each}
  </div>
</div>

<style>
  .wheel-wrap {
    position: relative;
    width: min(320px, 84vw);
    margin: 0 auto;
  }
  .pointer {
    position: absolute;
    top: -14px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 28px;
    color: #f2b544;
    z-index: 2;
    filter: drop-shadow(0 3px 3px rgb(0 0 0 / 0.5));
  }
  .wheel {
    width: 100%;
    display: block;
    border-radius: 50%;
    box-shadow:
      0 0 0 6px #7a4a2a,
      0 0 0 9px #f2b544,
      0 16px 30px rgb(0 0 0 / 0.5);
  }
  .lbl {
    font-family: var(--font-title);
    font-weight: 800;
    font-size: 12px;
    fill: #fff;
    paint-order: stroke;
    stroke: rgb(0 0 0 / 0.35);
    stroke-width: 3px;
  }
  .faces {
    display: flex;
    justify-content: center;
    gap: 4px;
    margin-top: 16px;
    flex-wrap: wrap;
  }
</style>
