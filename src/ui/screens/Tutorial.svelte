<script lang="ts">
/** Tutorial interaktif 10 langkah. Demo menggunakan enjin sebenar (bukan animasi palsu). */
import { onDestroy } from 'svelte';
import { fly } from 'svelte/transition';
import { CHARACTER_LOOKS } from '../../data/avatars';
import { applyMove, createGame, type GameState, TRADITIONAL_RULES } from '../../engine';
import { award, persist, progress } from '../../game/progress.svelte';
import { sfx } from '../../services/audio';
import Avatar from '../components/Avatar.svelte';
import Pit from '../components/Pit.svelte';

let { onfinish, onpractice }: { onfinish: () => void; onpractice: () => void } = $props();

const RULES = { ...TRADITIONAL_RULES, simultaneousStart: false };
function demo(seeds: Record<number, number> | null): GameState {
  const s = createGame(RULES);
  if (seeds) {
    s.board.fill(0);
    for (const [k, v] of Object.entries(seeds)) s.board[Number(k)] = v;
  }
  return s;
}

interface Step {
  title: string;
  text: string;
  board: Record<number, number> | null;
  hl?: number[];
  tap?: number;
  after?: string;
}

const STEPS: Step[] = [
  {
    title: 'Mengenali papan',
    text: 'Ini papan congkak. Ada 14 lubang kecil dan 2 rumah besar. Setiap lubang bermula dengan 7 biji buah.',
    board: null,
  },
  {
    title: 'Lubang anda',
    text: 'Baris BAWAH ialah 7 lubang anda. Anda hanya boleh memilih lubang anda sendiri.',
    board: null,
    hl: [0, 1, 2, 3, 4, 5, 6],
  },
  {
    title: 'Lubang lawan',
    text: 'Baris ATAS ialah lubang lawan. Buah anda akan melalui lubang ini juga.',
    board: null,
    hl: [8, 9, 10, 11, 12, 13, 14],
  },
  {
    title: 'Rumah',
    text: 'Rumah anda di sebelah KIRI, rumah lawan di sebelah kanan. Buah dalam rumah ialah markah anda!',
    board: null,
    hl: [7, 15],
  },
  {
    title: 'Memilih lubang',
    text: 'Tekan lubang yang bercahaya untuk mengambil semua buahnya.',
    board: { 3: 3, 10: 2, 12: 1 },
    tap: 3,
    after: 'Bagus! Buah diagih sebiji-sebiji ke kiri (ikut jam).',
  },
  {
    title: 'Mengagih & main bersambung',
    text: 'Jika buah terakhir jatuh di lubang BERISI, semua buah di situ diangkat dan agihan diteruskan. Cuba!',
    board: { 6: 3, 9: 2, 13: 1 },
    tap: 6,
    after: 'Itulah main bersambung — rantaian boleh jadi panjang!',
  },
  {
    title: 'Giliran tambahan',
    text: 'Jika buah terakhir masuk ke RUMAH sendiri, anda dapat bermain lagi. Lubang ini ada 3 buah, tepat sampai ke rumah.',
    board: { 4: 3, 1: 2, 9: 3 },
    tap: 4,
    after: 'Giliran tambahan! Rancang supaya buah terakhir masuk rumah.',
  },
  {
    title: 'Tembak buah lawan',
    text: 'Jika buah terakhir jatuh di lubang KOSONG anda (selepas melalui rumah anda), anda menembak buah lawan di depannya!',
    board: { 6: 9, 14: 6, 10: 2 },
    tap: 6,
    after: 'Tembak! Semua buah lubang bertentangan masuk ke rumah anda.',
  },
  {
    title: 'Menamatkan pusingan',
    text: 'Jika buah terakhir jatuh di lubang kosong lawan, giliran tamat. Pusingan tamat apabila pemain yang perlu bermain tiada buah lagi.',
    board: { 1: 1, 7: 40, 15: 38, 9: 3, 12: 2 },
  },
  {
    title: 'Menentukan pemenang',
    text: 'Pusingan baharu: isi semula lubang dari rumah. Lubang yang tidak cukup menjadi hangus 🔥. Siapa tidak dapat mengisi satu lubang pun — kalah! Mod Pantas: rumah paling banyak menang.',
    board: { 7: 60, 15: 38 },
    hl: [7],
  },
];

let i = $state(0);
const step = $derived(STEPS[i]);
let demoState: GameState = $state.raw(demo(null));
let display: number[] = $state(demo(null).board.slice());
let done = $state(false);
let msg = $state('');
let timers: ReturnType<typeof setTimeout>[] = [];

function load() {
  timers.forEach(clearTimeout);
  timers = [];
  demoState = demo(step.board);
  display = demoState.board.slice();
  done = false;
  msg = '';
}
$effect(() => {
  void i;
  load();
});
onDestroy(() => timers.forEach(clearTimeout));

function tap(h: number) {
  if (step.tap !== h || done) return;
  sfx('pickup');
  const r = applyMove(demoState, h);
  const d = demoState.board.slice();
  display = d;
  let t = 0;
  for (const e of r.events) {
    if (e.type === 'pickup') timers.push(setTimeout(() => (display[e.pos] = 0), (t += 250)));
    if (e.type === 'sow')
      timers.push(
        setTimeout(
          () => {
            display[e.pos]++;
            sfx('seed');
          },
          (t += 180),
        ),
      );
    if (e.type === 'capture')
      timers.push(
        setTimeout(
          () => {
            display = r.state.board.slice();
            sfx('capture');
          },
          (t += 400),
        ),
      );
    if (e.type === 'extraTurn') timers.push(setTimeout(() => sfx('extra'), t + 100));
  }
  timers.push(
    setTimeout(() => {
      display = r.state.board.slice();
      done = true;
      msg = step.after ?? '';
    }, t + 400),
  );
  done = true;
}

function next() {
  sfx('click');
  if (i < STEPS.length - 1) i++;
  else finish(false);
}
function finish(practice: boolean) {
  progress.profile.tutorialDone = true;
  persist();
  award('tutorial');
  if (practice) onpractice();
  else onfinish();
}

const top = [8, 9, 10, 11, 12, 13, 14];
const bottom = [6, 5, 4, 3, 2, 1, 0];
const canNext = $derived(step.tap === undefined || msg !== '');
</script>

<main class="tut">
  <header>
    <div class="prog" aria-label="Langkah {i + 1} daripada {STEPS.length}">
      {#each STEPS as _, k (k)}<span class:on={k <= i}></span>{/each}
    </div>
    <button class="btn ghost" onclick={() => finish(false)}>Langkau Tutorial</button>
  </header>

  {#key i}
    <section class="card talk" in:fly={{ x: 30, duration: 220 }}>
      <Avatar look={CHARACTER_LOOKS.nurul} expression={msg ? 'win' : 'happy'} size={64} />
      <div>
        <h2>{i + 1}. {step.title}</h2>
        <p>{msg || step.text}</p>
      </div>
    </section>
  {/key}

  <div class="mini">
    <div class="h l"><Pit house count={display[7]} label="Rumah anda" /></div>
    {#each top as h (h)}
      <div class="c t" class:hl={step.hl?.includes(h)}><Pit count={display[h]} label="Lubang lawan" /></div>
    {/each}
    <div class="h r"><Pit house count={display[15]} label="Rumah lawan" /></div>
    {#each bottom as h (h)}
      <div class="c b" class:hl={step.hl?.includes(h)}>
        <Pit count={display[h]} selectable={step.tap === h && !done} label="Lubang anda" onclick={() => tap(h)} />
      </div>
    {/each}
  </div>
  <div class="labels"><span>⬅️ Rumah anda</span><span>Rumah lawan ➡️</span></div>

  <div class="nav">
    {#if i > 0}<button class="btn secondary" onclick={() => (i -= 1)}>Kembali</button>{/if}
    {#if i < STEPS.length - 1}
      <button class="btn" disabled={!canNext} onclick={next}>{canNext ? 'Seterusnya' : 'Tekan lubang bercahaya'}</button>
    {:else}
      <button class="btn pink" onclick={() => finish(true)}>Cuba Lawan Cik Nurul</button>
      <button class="btn secondary" onclick={() => finish(false)}>Selesai</button>
    {/if}
  </div>
</main>

<style>
  .tut {
    min-height: 100dvh;
    max-width: 720px;
    margin: 0 auto;
    padding: 16px;
    display: grid;
    gap: 16px;
    align-content: center;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .prog {
    display: flex;
    gap: 4px;
  }
  .prog span {
    width: 18px;
    height: 6px;
    border-radius: 999px;
    background: rgb(255 255 255 / 0.2);
  }
  .prog .on {
    background: var(--emas);
  }
  .talk {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 14px;
    padding: 14px;
    align-items: center;
  }
  h2 {
    color: var(--emas);
    font-size: 1.3rem;
  }
  p {
    margin: 4px 0 0;
  }
  .mini {
    --hole: min(calc((100vw - 56px) / 9.6), 64px);
    display: grid;
    grid-template-columns: repeat(9, var(--hole));
    gap: calc(var(--hole) * 0.25) calc(var(--hole) * 0.06);
    justify-content: center;
    padding: calc(var(--hole) * 0.35) calc(var(--hole) * 0.25);
    border-radius: calc(var(--hole) * 1.2);
    background: var(--board-bg);
    box-shadow: 0 14px 28px rgb(0 0 0 / 0.45);
    margin: 0 auto;
  }
  .h {
    grid-row: 1 / span 2;
  }
  .h.r {
    grid-column: 9;
  }
  .t {
    grid-row: 1;
  }
  .b {
    grid-row: 2;
  }
  .hl {
    border-radius: 50%;
    box-shadow: 0 0 0 3px var(--pandan), 0 0 16px 3px rgb(47 163 122 / 0.7);
  }
  .h :global(.pit) {
    border-radius: 40%;
  }
  .labels {
    display: flex;
    justify-content: space-between;
    font-size: 0.85rem;
    opacity: 0.8;
    max-width: 640px;
    width: 100%;
    margin: -8px auto 0;
  }
  .nav {
    display: flex;
    gap: 10px;
    justify-content: center;
    flex-wrap: wrap;
  }
</style>
