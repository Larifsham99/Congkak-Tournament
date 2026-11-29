# CONGKAK LEGEND — panduan Claude Code

Permainan congkak tradisional premium, offline-first PWA. Jenama: **MAWAR IKHLAS DIGITAL**. Bahasa UI: Bahasa Melayu.

## Arahan
- `npm run dev` — pelayan pembangunan
- `npm test` — semua ujian (Vitest + fast-check)
- `npm run check` — semakan jenis (svelte-check + tsc)
- `npm run lint` — Biome
- `npm run build` / `npm run preview` — build PWA & pratonton
- `npm run e2e` — ujian E2E (Playwright; lancar pelayan dev sendiri)
- `npm run stats` — statistik enjin (panjang permainan, rantaian, kitaran)
- `npm run sim -- --rules quick --games 40 --pairs ladder --nodes 30000 --open 4` — simulasi AI lawan AI (lihat docs/TESTING.md)

## Stack
Vite 8 · Svelte 5 (runes) · TypeScript strict · vite-plugin-pwa (Workbox) · Vitest · fast-check · Biome.
Diluluskan untuk fasa akan datang: GSAP, Howler, Dexie, Lucide, canvas-confetti, @fontsource. Pasang hanya bila fasa itu bermula.

## Peraturan kerja
1. `src/engine/` ialah **satu-satunya** sumber peraturan. Tulen: tiada DOM, tiada IO, tiada `Math.random`. Semua mod (2P, AI, simulasi) guna enjin ini.
2. Sebarang perubahan enjin **wajib** disertai ujian; `npm test` mesti lulus. Invarian: jumlah buah tetap.
3. AI (`src/ai/`) hanya guna API enjin; berjalan dalam Web Worker melalui `AiClient`. Personaliti = data dalam `personalities.ts`. Setiap karakter mesti kekal ada kadar silap > 0 (seronok > sukar).
4. UI hanya memainkan semula `GameEvent` dari enjin — jangan kira keadaan papan dalam UI.
5. Teks UI dalam Bahasa Melayu, dihimpun di `src/i18n/ms.ts`.
6. Data (karakter, tema, level, dialog) sebagai konfigurasi dalam `src/data/`, bukan kod berulang.
7. Perubahan minimum; tiada refactor besar tanpa sebab. Tiada perkhidmatan berbayar tanpa kelulusan.
8. Kerja ikut fasa (docs/FEATURES.md). Akhir fasa: kemas kini FEATURES.md & CHANGELOG.md, lapor ringkas, tunggu kelulusan.

## Nota UI
- Pengawal: `src/game/controller.svelte.ts` (`state` = $state.raw, diganti setiap langkah; `display` untuk animasi). Mod dev: `window.__game` untuk ujian E2E.
- Save: `src/game/save.ts` (Dexie, `parseSave` mengesahkan; naikkan `SAVE_VERSION` + migrasi jika `GameState` berubah).

## Dokumen (baca yang relevan sahaja)
- docs/RULES.md — peraturan congkak yang dilaksanakan
- docs/ARCHITECTURE.md — seni bina & indeks papan
- docs/FEATURES.md — status ciri / fasa
- docs/DECISIONS.md — keputusan teknikal
- docs/TESTING.md — panduan ujian
- docs/CHANGELOG.md
