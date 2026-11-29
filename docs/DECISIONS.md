# Keputusan Teknikal

| Tarikh | Keputusan | Sebab |
|---|---|---|
| 2026-11-29 | Stack: Vite + Svelte 5 + TypeScript + vite-plugin-pwa | Bundle kecil, offline-first; diluluskan |
| 2026-11-29 | Papan dirender DOM/SVG, bukan Phaser/Canvas | 16 slot sahaja; responsif & ringan |
| 2026-11-29 | Library diluluskan: GSAP, Howler, Dexie, Lucide, canvas-confetti, @fontsource. Tidak guna: Motion, Phaser, Lottie, library roda/carta | Dependency minimum |
| 2026-11-29 | Peraturan tradisional sebagai lalai (docs/RULES.md) | Diluluskan pemilik |
| 2026-11-29 | Giliran bergilir (bukan mula serentak) | Adil untuk AI & satu peranti |
| 2026-11-29 | Pusingan tamat apabila pemain yang perlu bergerak tiada buah | Tiada "pass" dalam congkak; baki ke pemilik |
| 2026-11-29 | Isi semula pusingan baharu bermula lubang pertama arah agihan; lubang hangus di hujung dekat rumah | Konsisten & mudah difahami |
| 2026-11-29 | `maxRounds` = 30 sebagai had keselamatan | Simulasi rawak: permainan tradisional jarang tamat sendiri (~50 langkah/pusingan). Akan dinilai semula selepas simulasi AI |
| 2026-11-29 | Ilustrasi karakter: SVG vektor dihasilkan sendiri | Percuma, ringan, konsisten; diluluskan |
| 2026-11-29 | Lint/format: Biome (tidak untuk .svelte unused-vars; svelte-check menyemak) | Satu tool, pantas |
| 2026-11-29 | Semua karakter AI (termasuk Mak Intan) ada kadar silap > 0; silap hanya antara langkah "munasabah" (`maxMistakeLoss`); kadar silap naik apabila AI mendahului jauh | Arahan pemilik: AI pandai tetapi seronok, bukan terlalu sukar |
| 2026-11-29 | Carian AI di Web Worker dengan had masa (50–600 ms) | Telefon tidak membeku |
| 2026-11-29 | DAPATAN: pemain pertama dalam giliran bergilir boleh mengumpul 60–85/98 buah pada giliran pertama (rantaian giliran tambahan); AI vs AI pemain pertama menang 30/30. Peraturan pembukaan perlu diputuskan (cadangan: mula serentak pusingan 1) | Simulasi `scripts/simulate.ts` |
| 2026-11-29 | Kalibrasi guna `--open 4` (4 langkah pembukaan rawak, sama untuk kedua-dua susunan tempat duduk) | Supaya kelebihan pemain pertama tidak menyembunyikan kekuatan |
