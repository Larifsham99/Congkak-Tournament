<script lang="ts">
import { houseOf, type Player } from '../../engine/board';
import type { GameController } from '../../game/controller.svelte';
import { t } from '../../i18n/ms';
import Pit from './Pit.svelte';

let { game }: { game: GameController } = $props();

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

<div class="board" style:--cols={n + 2}>
  <div class="house left">
    <Pit
      house
      count={game.display[houseOf(0, n)]}
      hand={handAt(houseOf(0, n))}
      label="{t.play.house} {game.nameOf(0)}: {game.display[houseOf(0, n)]} buah"
    />
  </div>
  {#each top as i (i)}
    <div class="cell top">
      <Pit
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
      count={game.display[houseOf(1, n)]}
      hand={handAt(houseOf(1, n))}
      label="{t.play.house} {game.nameOf(1)}: {game.display[houseOf(1, n)]} buah"
    />
  </div>
  {#each bottom as i (i)}
    <div class="cell bottom">
      <Pit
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
    display: grid;
    grid-template-columns: repeat(var(--cols), var(--hole));
    grid-template-rows: auto auto;
    column-gap: calc(var(--hole) * 0.06);
    row-gap: calc(var(--hole) * 0.3);
    align-items: center;
    justify-content: center;
    padding: calc(var(--hole) * 0.35) calc(var(--hole) * 0.25);
    border-radius: calc(var(--hole) * 1.2);
    background:
      repeating-linear-gradient(92deg, rgb(255 255 255 / 0.035) 0 3px, transparent 3px 11px),
      linear-gradient(180deg, var(--kayu-cerah), var(--kayu) 45%, var(--kayu-gelap));
    box-shadow:
      inset 0 2px 0 rgb(255 255 255 / 0.25),
      inset 0 -6px 12px rgb(0 0 0 / 0.35),
      0 16px 30px rgb(0 0 0 / 0.45);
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
