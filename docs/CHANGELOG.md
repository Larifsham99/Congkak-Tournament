# Changelog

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
