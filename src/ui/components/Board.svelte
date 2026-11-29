<script lang="ts">
import { themeById } from '../../data/themes';
import { houseOf, type Player } from '../../engine/board';
import type { GameController } from '../../game/controller.svelte';
import { progress } from '../../game/progress.svelte';
import { t } from '../../i18n/ms';
import Pit from './Pit.svelte';

let { game }: { game: GameController } = $props();

const theme = $derived(themeById(progress.profile.theme));
const n = $derived(game.state.config.holesPerSide);
/** Baris atas: lubang Pemain 2 kiri→kanan (n+1..2n). Baris bawah: Pemain 1 kanan→kiri (0..n-1). */
const top = $derived(Array.from({ length: n }, (_, k) => n + 1 + k));
const bottom = $derived(Array.from({ length: n }, (_, k) => n - 1 - k));
const sel0 = $derived(game.selectable(0));
const sel1 = $derived(game.selectable(1));

function handAt(i: number) {
  for (const p of [0, 1] as Player[]) {
    const h = game.hands[p];
    if (h && h.pos === i) return { count: h.count, player: p };
  }
  return null;
}
const holeLabel = (i: number, p: Player) =>
  `${game.nameOf(p)}, lubang ${p === 0 ? i + 1 : i - n}: ${game.display[i]} buah`;
</script>

<div class="board theme-{theme.id}" style:--cols={n + 2}>
  {#if theme.ornament}
    <span class="orn l" aria-hidden="true">{theme.ornament}</span>
    <span class="orn r" aria-hidden="true">{theme.ornament}</span>
  {/if}
  <div class="house left">
    <Pit
      house
      palette={theme.seeds}
      count={game.display[houseOf(0, n)]}
      hand={handAt(houseOf(0, n))}
      label="{t.play.house} {game.nameOf(0)}: {game.display[houseOf(0, n)]} buah"
    />
  </div>
  {#each top as i (i)}
    <div class="cell top">
      <Pit
        palette={theme.seeds}
        count={game.display[i]}
        burnt={game.state.burnt[i]}
        selectable={sel1.includes(i)}
        picked={game.picks[1] === i}
        last={game.lastPos === i}
        hand={handAt(i)}
        label={holeLabel(i, 1)}
        onclick={() => game.tap(i)}
      />
    </div>
  {/each}
  <div class="house right">
    <Pit
      house
      palette={theme.seeds}
      count={game.display[houseOf(1, n)]}
      hand={handAt(houseOf(1, n))}
      label="{t.play.house} {game.nameOf(1)}: {game.display[houseOf(1, n)]} buah"
    />
  </div>
  {#each bottom as i (i)}
    <div class="cell bottom">
      <Pit
        palette={theme.seeds}
        count={game.display[i]}
        burnt={game.state.burnt[i]}
        selectable={sel0.includes(i)}
        picked={game.picks[0] === i}
        last={game.lastPos === i}
        hand={handAt(i)}
        label={holeLabel(i, 0)}
        onclick={() => game.tap(i)}
      />
    </div>
  {/each}
</div>

<style>
  .board {
    --hole: min(calc((100vw - 56px) / (var(--cols) + 0.6)), 74px);
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--cols), var(--hole));
    grid-template-rows: auto auto;
    column-gap: calc(var(--hole) * 0.06);
    row-gap: calc(var(--hole) * 0.3);
    align-items: center;
    justify-content: center;
    padding: calc(var(--hole) * 0.35) calc(var(--hole) * 0.25);
    border-radius: calc(var(--hole) * 1.2);
    background: var(--board-bg);
    box-shadow:
      inset 0 2px 0 rgb(255 255 255 / 0.25),
      inset 0 -6px 12px rgb(0 0 0 / 0.35),
      0 16px 30px rgb(0 0 0 / 0.45);
  }
  .theme-neon {
    box-shadow:
      0 0 0 2px #22e4ff,
      0 0 24px 4px rgb(34 228 255 / 0.45),
      0 0 50px 8px rgb(255 79 216 / 0.25);
  }
  .theme-kartun {
    box-shadow:
      0 0 0 4px #3a2208,
      0 10px 0 #3a2208;
  }
  .theme-diraja {
    box-shadow:
      0 0 0 3px #fff2b3,
      0 0 30px 6px rgb(255 215 0 / 0.4),
      0 16px 30px rgb(0 0 0 / 0.5);
  }
  .orn {
    position: absolute;
    top: -0.6em;
    font-size: calc(var(--hole) * 0.4);
    filter: drop-shadow(0 2px 3px rgb(0 0 0 / 0.4));
  }
  .orn.l {
    left: 8%;
  }
  .orn.r {
    right: 8%;
  }
  .house {
    grid-row: 1 / span 2;
  }
  .house.left {
    grid-column: 1;
  }
  .house.right {
    grid-column: var(--cols);
  }
  .top {
    grid-row: 1;
  }
  .bottom {
    grid-row: 2;
  }
</style>
