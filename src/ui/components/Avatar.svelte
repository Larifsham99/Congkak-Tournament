<script lang="ts">
/** Avatar sementara (huruf + warna). Ilustrasi SVG penuh menyusul dalam Fasa visual. */
interface Props {
  name: string;
  color?: string;
  size?: number;
  boss?: boolean;
  active?: boolean;
}
let { name, color = '#7a4a2a', size = 48, boss = false, active = false }: Props = $props();
const initial = $derived(
  name
    .replace(/^(Cik|Bro|Mek|Mak)\s+/i, '')
    .charAt(0)
    .toUpperCase() || '?',
);
</script>

<div
  class="avatar"
  class:active
  style:--c={color}
  style:width="{size}px"
  style:height="{size}px"
  style:font-size="{size * 0.46}px"
  aria-hidden="true"
>
  {#if boss}<span class="crown">👑</span>{/if}
  {initial}
</div>

<style>
  .avatar {
    position: relative;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: 50%;
    font-family: var(--font-title);
    font-weight: 800;
    color: #fff;
    background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--c) 60%, white), var(--c) 60%, color-mix(in srgb, var(--c) 70%, black));
    box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.25), 0 3px 8px rgb(0 0 0 / 0.35);
    text-shadow: 0 2px 0 rgb(0 0 0 / 0.25);
    transition: box-shadow 0.2s;
  }
  .active {
    box-shadow: 0 0 0 3px var(--krim), 0 0 18px 4px color-mix(in srgb, var(--c) 70%, transparent);
  }
  .crown {
    position: absolute;
    top: -0.55em;
    font-size: 0.6em;
    filter: drop-shadow(0 2px 2px rgb(0 0 0 / 0.4));
  }
</style>
