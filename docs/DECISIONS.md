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
