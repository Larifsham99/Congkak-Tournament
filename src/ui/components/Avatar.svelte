<script lang="ts">
/** Ilustrasi karakter SVG parametrik dengan ekspresi. Ringan (tiada fail imej). */
import type { Expression, Look } from '../../data/avatars';

interface Props {
  look: Look;
  expression?: Expression;
  size?: number;
  boss?: boolean;
  active?: boolean;
  label?: string;
}
let {
  look,
  expression = 'neutral',
  size = 48,
  boss = false,
  active = false,
  label,
}: Props = $props();

const uid = $props.id();
const covered = $derived(look.headwear === 'hijab' || look.headwear === 'crownHijab');
const dark = (c: string) => `color-mix(in srgb, ${c} 70%, black)`;
</script>

<div class="avatar" class:active class:boss style:width="{size}px" style:height="{size}px" style:font-size="{size}px" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
  <svg viewBox="0 0 100 100" width={size} height={size}>
    <defs>
      <clipPath id="clip-{uid}"><circle cx="50" cy="50" r="50" /></clipPath>
      <pattern id="pat-{uid}" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="5" cy="5" r="2" fill={look.accent} opacity="0.55" />
        <circle cx="0" cy="0" r="1.2" fill="#fff" opacity="0.35" />
        <circle cx="10" cy="10" r="1.2" fill="#fff" opacity="0.35" />
      </pattern>
    </defs>
    <g clip-path="url(#clip-{uid})">
      <rect width="100" height="100" fill={look.bg} />
      <circle cx="20" cy="18" r="22" fill="#fff" opacity="0.25" />
      <!-- badan -->
      <path d="M12 100 C14 78 30 72 50 72 C70 72 86 78 88 100 Z" fill={look.outfit} />
      <path d="M40 72 L50 84 L60 72 Z" fill={dark(look.outfit)} opacity="0.5" />

      {#if covered}
        <!-- tudung -->
        <path d="M22 54 C20 26 34 14 50 14 C66 14 80 26 78 54 C80 70 70 84 50 86 C30 84 20 70 22 54 Z" fill={look.hairColor} />
        {#if look.pattern}
          <path d="M22 54 C20 26 34 14 50 14 C66 14 80 26 78 54 C80 70 70 84 50 86 C30 84 20 70 22 54 Z" fill="url(#pat-{uid})" />
        {/if}
        <path d="M30 80 C38 86 62 86 70 80 L74 100 L26 100 Z" fill={look.hairColor} />
      {:else}
        <rect x="44" y="62" width="12" height="12" rx="4" fill={look.skin} />
      {/if}

      <!-- muka -->
      <ellipse cx="50" cy="50" rx={covered ? 19 : 21} ry={covered ? 21 : 23} fill={look.skin} />
      {#if !covered}
        <ellipse cx="29" cy="52" rx="4" ry="6" fill={look.skin} />
        <ellipse cx="71" cy="52" rx="4" ry="6" fill={look.skin} />
        {#if look.earrings}<circle cx="29" cy="60" r="2" fill={look.accent} /><circle cx="71" cy="60" r="2" fill={look.accent} />{/if}
      {/if}

      <!-- penutup kepala -->
      {#if covered}
        <path d="M31 40 C34 26 66 26 69 40 C62 33 38 33 31 40 Z" fill={dark(look.hairColor)} opacity="0.35" />
        <circle cx="50" cy="76" r="3.2" fill={look.accent} stroke="#fff" stroke-width="0.8" />
        {#if look.headwear === 'crownHijab'}
          <path d="M34 16 L38 4 L44 12 L50 1 L56 12 L62 4 L66 16 Z" fill="#ffd54a" stroke="#c98b14" stroke-width="1.2" />
          <circle cx="50" cy="8" r="2" fill="#e0457b" />
        {/if}
      {:else if look.headwear === 'hair'}
        <path d="M28 46 C26 22 44 16 54 18 C70 18 76 32 72 46 C68 36 60 30 50 32 C40 30 32 36 28 46 Z" fill={look.hairColor} />
      {:else if look.headwear === 'cap'}
        <path d="M28 40 C28 22 72 22 72 40 Z" fill={look.hairColor} />
        <path d="M50 38 L80 40 C80 44 60 44 50 42 Z" fill={dark(look.hairColor)} />
        <circle cx="50" cy="24" r="2" fill={look.accent} />
      {:else if look.headwear === 'bandana'}
        <path d="M29 38 L34 22 L40 30 L46 18 L52 28 L58 18 L64 30 L70 24 L71 40 Z" fill="#2b1a10" />
        <rect x="27" y="34" width="46" height="7" rx="3" fill={look.hairColor} />
        <path d="M72 36 L82 32 L80 42 Z" fill={look.hairColor} />
      {:else if look.headwear === 'songkok'}
        <path d="M30 42 C30 34 34 30 36 30 L64 30 C66 30 70 34 70 42 Z" fill="#2b1a10" />
        <rect x="31" y="20" width="38" height="14" rx="2" fill={look.hairColor} />
        <rect x="31" y="30" width="38" height="2.5" fill={look.accent} />
      {/if}

      <!-- kening -->
      {#if expression === 'surprised'}
        <path d="M37 35 Q42 31 46 35" stroke="#2b1a10" stroke-width="2" fill="none" stroke-linecap="round" />
        <path d="M54 35 Q58 31 63 35" stroke="#2b1a10" stroke-width="2" fill="none" stroke-linecap="round" />
      {:else if expression === 'sad' || expression === 'lose'}
        <path d="M37 39 L46 37" stroke="#2b1a10" stroke-width="2" stroke-linecap="round" />
        <path d="M54 37 L63 39" stroke="#2b1a10" stroke-width="2" stroke-linecap="round" />
      {:else if expression === 'thinking'}
        <path d="M37 39 L46 39" stroke="#2b1a10" stroke-width="2" stroke-linecap="round" />
        <path d="M54 36 Q58 33 63 36" stroke="#2b1a10" stroke-width="2" fill="none" stroke-linecap="round" />
      {:else}
        <path d="M37 38 Q42 36 46 38" stroke="#2b1a10" stroke-width="1.8" fill="none" stroke-linecap="round" />
        <path d="M54 38 Q58 36 63 38" stroke="#2b1a10" stroke-width="1.8" fill="none" stroke-linecap="round" />
      {/if}

      <!-- mata -->
      {#if expression === 'happy' || expression === 'win'}
        <path d="M38 47 Q42 42 46 47" stroke="#2b1a10" stroke-width="2.4" fill="none" stroke-linecap="round" />
        <path d="M54 47 Q58 42 62 47" stroke="#2b1a10" stroke-width="2.4" fill="none" stroke-linecap="round" />
      {:else if expression === 'lose'}
        <path d="M38 45 Q42 49 46 45" stroke="#2b1a10" stroke-width="2.4" fill="none" stroke-linecap="round" />
        <path d="M54 45 Q58 49 62 45" stroke="#2b1a10" stroke-width="2.4" fill="none" stroke-linecap="round" />
        <path d="M64 50 Q66 55 64 57 Q62 55 64 50 Z" fill="#7cc4f0" />
      {:else if expression === 'surprised'}
        <circle cx="42" cy="45" r="4" fill="#fff" stroke="#2b1a10" stroke-width="1.2" />
        <circle cx="58" cy="45" r="4" fill="#fff" stroke="#2b1a10" stroke-width="1.2" />
        <circle cx="42" cy="45" r="2" fill="#2b1a10" />
        <circle cx="58" cy="45" r="2" fill="#2b1a10" />
      {:else if expression === 'thinking'}
        <circle cx="43.5" cy="44" r="2.6" fill="#2b1a10" />
        <circle cx="59.5" cy="44" r="2.6" fill="#2b1a10" />
      {:else}
        <ellipse cx="42" cy="45.5" rx="2.6" ry="3" fill="#2b1a10" />
        <ellipse cx="58" cy="45.5" rx="2.6" ry="3" fill="#2b1a10" />
        <circle cx="43" cy="44.4" r="0.9" fill="#fff" />
        <circle cx="59" cy="44.4" r="0.9" fill="#fff" />
      {/if}

      {#if look.glasses}
        <circle cx="42" cy="45.5" r="6" fill="none" stroke="#2b1a10" stroke-width="1.6" />
        <circle cx="58" cy="45.5" r="6" fill="none" stroke="#2b1a10" stroke-width="1.6" />
        <path d="M48 45.5 L52 45.5" stroke="#2b1a10" stroke-width="1.6" />
      {/if}

      {#if look.blush || expression === 'happy' || expression === 'win'}
        <ellipse cx="36" cy="54" rx="3.6" ry="2" fill="#ff7a8a" opacity="0.45" />
        <ellipse cx="64" cy="54" rx="3.6" ry="2" fill="#ff7a8a" opacity="0.45" />
      {/if}

      <!-- mulut -->
      {#if expression === 'happy'}
        <path d="M42 57 Q50 64 58 57" stroke="#7a2a1a" stroke-width="2.2" fill="none" stroke-linecap="round" />
      {:else if expression === 'win'}
        <path d="M41 56 Q50 68 59 56 Z" fill="#7a2a1a" />
        <path d="M44 58 Q50 61 56 58" fill="#fff" />
      {:else if expression === 'surprised'}
        <ellipse cx="50" cy="59" rx="3.4" ry="4.2" fill="#7a2a1a" />
      {:else if expression === 'thinking'}
        <path d="M44 59 L55 57" stroke="#7a2a1a" stroke-width="2.2" stroke-linecap="round" />
      {:else if expression === 'sad' || expression === 'lose'}
        <path d="M43 61 Q50 55 57 61" stroke="#7a2a1a" stroke-width="2.2" fill="none" stroke-linecap="round" />
      {:else}
        <path d="M44 57 Q50 61 56 57" stroke="#7a2a1a" stroke-width="2.2" fill="none" stroke-linecap="round" />
      {/if}
    </g>
  </svg>
  {#if boss && look.headwear !== 'crownHijab'}<span class="crown" aria-hidden="true">👑</span>{/if}
</div>

<style>
  .avatar {
    position: relative;
    flex: none;
    border-radius: 50%;
    box-shadow:
      inset 0 0 0 2px rgb(255 255 255 / 0.25),
      0 3px 8px rgb(0 0 0 / 0.35);
    transition: box-shadow 0.2s, transform 0.2s;
  }
  svg {
    display: block;
    border-radius: 50%;
  }
  .active {
    box-shadow:
      0 0 0 3px var(--krim),
      0 0 18px 4px rgb(242 181 68 / 0.6);
  }
  .boss {
    box-shadow:
      0 0 0 3px #ffd54a,
      0 0 22px 6px rgb(224 69 123 / 0.6);
  }
  .crown {
    position: absolute;
    top: -14%;
    right: -6%;
    font-size: 0.32em;
    transform: rotate(18deg);
    filter: drop-shadow(0 2px 2px rgb(0 0 0 / 0.4));
  }
</style>
