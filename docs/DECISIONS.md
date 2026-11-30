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
| 2026-11-29 | **Mula serentak pusingan 1** (pilihan A pemilik). Pemain yang mati dahulu mendapat giliran biasa pertama | Menghapuskan kelebihan pemain pertama dalam mod tradisional (pemula menang 30–50% dalam perlawanan sesama sendiri, berbanding 100% sebelum ini) |
| 2026-11-29 | AI fasa serentak mensimulasikan setiap gabungan pilihan sendiri × lawan, nilai = 50% purata + 50% kes terburuk | Anggaran "main seorang diri" menyebabkan Mak Intan kalah 90% kepada Qayyum |
| 2026-11-29 | Mod tradisional dicadangkan sebagai mod utama cabaran AI; Mod Pantas untuk santai | Mod Pantas (1 pusingan) masih dikuasai pemula apabila pemain setara (80–100%) — tiada peluang bangkit |
| 2026-11-29 | UI tanpa router; `screen` state dalam App.svelte | 4 skrin sahaja; kurang dependency |
| 2026-11-29 | GSAP belum dipasang: animasi MVP guna event playback + CSS | Cukup untuk MVP; GSAP dinilai semula dalam fasa visual |
| 2026-11-29 | Save dalam Dexie `kv` (satu slot `save:current`), tetapan dalam localStorage | Data kecil; skema berversi |
| 2026-11-29 | Menu utama hanya memaparkan ciri yang berfungsi | Arahan pemilik: tiada butang tidak berfungsi |
| 2026-11-29 | Audio disintesis dengan Web Audio, bukan Howler + fail audio | Tiada isu lesen, 0 KB aset, offline; satu AudioContext & satu gelung muzik elak pertindihan |
| 2026-11-29 | GSAP tidak dipasang | Roda guna requestAnimationFrame + easing; animasi lain CSS/Svelte. Jimat ~25 KB |
| 2026-11-29 | Ilustrasi karakter = SVG parametrik (`Look` + 7 ekspresi) | Ringan, konsisten, boleh ditambah; diluluskan |
| 2026-11-29 | Unlock karakter: tewaskan karakter sebelumnya; "Mod bebas" buka semua untuk undian/pilih | Ikut spesifikasi roda (hanya karakter dibuka) + pilihan bebas |
| 2026-11-29 | Statistik profil = perlawanan lawan AI; 2P → leaderboard tempatan ikut nama | Satu peranti, tiada akaun; jelas siapa pemilik profil |
| 2026-11-29 | XP: menang 40 + 15×bintang karakter + 10×bintang; kalah 10 + 2×; seri 20 + 5×; 2P 15. Misi +30 XP/+20 mata | Ganjaran munasabah, tidak terlalu rumit |
| 2026-11-29 | Undian & roda guna `secureInt` (crypto + rejection sampling); keputusan sebelum animasi | Adil & tidak dipengaruhi animasi |
| 2026-11-29 | Tema = pemboleh ubah CSS pada `:root` | Tukar tema tanpa muat semula; 0 aset imej |
| 2026-11-30 | Hosting: GitHub Pages melalui Actions; `VITE_BASE=/<nama-repo>/` semasa build | Percuma, HTTPS (diperlukan PWA), terus dari repo |
