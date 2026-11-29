# Ujian

- `npm test` — Vitest. `tests/engine/rules.test.ts` (kes peraturan khusus), `tests/engine/properties.test.ts` (fast-check: jumlah buah tetap, tiada nilai negatif, lubang hangus kosong, giliran betul, permainan sentiasa tamat — semua konfigurasi).
- `tests/engine/helpers.ts` → `stateWith({indeks: buah}, {current, config, burnt})` untuk membina papan ujian.
- `npm run stats` — statistik permainan rawak (purata langkah, rantaian terpanjang, kitaran).
- Offline: `npm run build && npm run preview`, kemudian Playwright `context.setOffline(true)` + reload.

Keputusan terkini (2026-11-29): 22/22 lulus. Statistik rawak: Mod Pantas ~60 langkah/permainan; rantaian terpanjang 309 agihan; 0 kitaran; ~4 µs/langkah.
