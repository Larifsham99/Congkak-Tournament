<script lang="ts">
/** Penerangan peraturan ringkas (digunakan dalam modal bantuan & tutorial). */
const RULES: [string, string][] = [
  [
    '🪵 Papan',
    'Setiap pemain ada 7 lubang kecil dan 1 rumah (di sebelah kiri pemain). Setiap lubang bermula dengan 7 biji buah.',
  ],
  [
    '🤝 Mula serentak',
    'Pusingan pertama dimulakan serentak: kedua-dua pemain memilih satu lubang pada masa yang sama.',
  ],
  [
    '👉 Mengagih',
    'Ambil semua buah dari lubang pilihan, agih sebiji-sebiji ikut arah jam: lubang sendiri → rumah sendiri → lubang lawan. Rumah lawan dilangkau.',
  ],
  [
    '🔁 Main bersambung',
    'Jika buah terakhir jatuh di lubang berisi, angkat semua buah di situ dan teruskan mengagih.',
  ],
  ['🏠 Giliran tambahan', 'Jika buah terakhir masuk ke rumah sendiri, anda bermain lagi.'],
  [
    '🎯 Tembak',
    'Jika buah terakhir jatuh di lubang kosong sendiri (selepas melepasi rumah sendiri), ambil semua buah lubang lawan yang bertentangan.',
  ],
  ['💀 Mati', 'Jika buah terakhir jatuh di lubang kosong lawan, giliran tamat.'],
  [
    '🌙 Pusingan tamat',
    'Apabila pemain yang perlu bermain tiada buah, baki buah masuk ke rumah pemiliknya.',
  ],
  [
    '🔥 Lubang hangus',
    'Pusingan baharu: isi lubang 7 sebiji dari rumah. Lubang yang tidak cukup buah menjadi hangus.',
  ],
  [
    '🏆 Pemenang',
    'Mod Tradisional: pemain yang tidak dapat mengisi satu lubang pun kalah. Mod Pantas: rumah paling banyak menang.',
  ],
];
</script>

<dl class="rules">
  {#each RULES as [title, desc] (title)}
    <div>
      <dt>{title}</dt>
      <dd>{desc}</dd>
    </div>
  {/each}
</dl>

<style>
  .rules {
    display: grid;
    gap: 10px;
    margin: 0;
    text-align: left;
    max-height: 55vh;
    overflow: auto;
  }
  dt {
    font-family: var(--font-title);
    font-weight: 800;
    color: var(--accent, var(--emas));
  }
  dd {
    margin: 0;
    font-size: 0.92rem;
    opacity: 0.9;
  }
</style>
