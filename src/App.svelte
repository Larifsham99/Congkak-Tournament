<script lang="ts">
// Skrin sementara (Fasa 2). UI permainan sebenar dibina pada Fasa 3.
import { countAll, createGame, legalMoves } from './engine';

const game = createGame();
</script>

<main>
  <img src="/icon.svg" alt="" width="128" height="128" />
  <h1>CONGKAK LEGEND</h1>
  <p class="brand">oleh MAWAR IKHLAS DIGITAL</p>
  <p>Enjin peraturan sedia: {countAll(game)} buah, {legalMoves(game).length} langkah sah.</p>
  <p class="note">Pembangunan dalam proses — Fasa 2</p>
</main>

<style>
  main { min-height: 100dvh; display: grid; place-content: center; text-align: center; padding: 16px; gap: 4px; }
  img { margin: 0 auto; }
  h1 { color: var(--emas); letter-spacing: 0.06em; margin: 8px 0 0; }
  .brand { color: var(--mawar); font-weight: 700; margin-top: 0; }
  .note { opacity: 0.6; font-size: 0.9rem; }
</style>
