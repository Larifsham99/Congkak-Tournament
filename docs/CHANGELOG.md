# Changelog

## 1.0.1 — 2026-11-30
- Deploy GitHub Pages: workflow Actions (uji → bina → terbit), laluan asas `VITE_BASE`, manifest `start_url`/`scope` ikut laluan
- README dengan pautan main & cara pasang di telefon

## 1.0.0 — 2026-11-29
- Sistem undian: Undian Rawak, Roda Bertuah (adil, kesan Boss), Pilih Sendiri dengan kunci, Sejarah undian, kecualikan karakter, Mod bebas
- Progression: XP/level, bintang, unlock karakter & tema, 16 lencana, misi harian, mata ganjaran, pop-up ganjaran
- Skrin baharu: hab Home, Level & Cabaran, Profil (edit/reset), Scoreboard (statistik, leaderboard tempatan, sejarah), Koleksi Tema, Pencapaian, Tetapan, Tutorial interaktif
- Visual: 10 tema papan, ilustrasi SVG 8 karakter + 8 avatar pemain dengan 7 ekspresi, pengenalan karakter & kesan Boss, confetti
- Dialog karakter (intro, tembak, giliran tambahan, berfikir, tersilap, menang/kalah), petua kali pertama, bantuan peraturan dalam permainan
- Audio Web Audio sintesis + muzik latar; kawalan kelantangan
- PWA: ikon PNG, prompt kemas kini, indikator sedia offline
- Ujian progression & E2E penuh

## 0.4.0 — 2026-11-29
- Gameplay MVP: menu, pilih lawan, dua pemain, papan & animasi agihan, modal pusingan/keputusan, menu jeda
- Simpan automatik & sambung (Dexie), indikator luar talian, fon & ikon (Fontsource, Lucide)
- Ujian pengawal & save; ujian E2E Playwright

## 0.3.0 — 2026-11-29
- Mula serentak pusingan 1 (`src/engine/simultaneous.ts`), `advance()` untuk semua fasa
- AI fasa serentak: simulasi gabungan pilihan sendiri × lawan (`chooseFor`)
- Simulasi: `--pairs self`, statistik "pemula menang"; kalibrasi semula

## 0.2.0 — 2026-11-29
- AI: minimax + alpha-beta + iterative deepening + transposition table (`src/ai/`)
- 8 personaliti karakter dengan silap munasabah & mod bermurah hati
- Web Worker + `AiClient` (fallback thread utama)
- RNG berbenih & RNG kriptografi adil (`src/services/rng.ts`)
- Skrip simulasi AI lawan AI (`npm run sim`) & ujian AI
- Dapatan: kelebihan besar pemain pertama — peraturan pembukaan perlu keputusan

## 0.1.0 — 2026-11-29
- Setup projek: Vite 8, Svelte 5, TypeScript, PWA, Vitest, fast-check, Biome
- Enjin peraturan congkak tradisional (`src/engine/`) dengan ujian unit & property-based
- PWA asas (manifest, ikon, service worker) — disahkan dibuka offline
- Dokumentasi: CLAUDE.md, docs/*
