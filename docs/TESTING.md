# Ujian

- `npm test` — Vitest. `tests/engine/rules.test.ts` (kes peraturan khusus), `tests/engine/properties.test.ts` (fast-check: jumlah buah tetap, tiada nilai negatif, lubang hangus kosong, giliran betul, permainan sentiasa tamat — semua konfigurasi).
- `tests/engine/helpers.ts` → `stateWith({indeks: buah}, {current, config, burnt})` untuk membina papan ujian.
- `npm run stats` — statistik permainan rawak (purata langkah, rantaian terpanjang, kitaran).
- Offline: `npm run build && npm run preview`, kemudian Playwright `context.setOffline(true)` + reload.

Keputusan terkini (2026-11-29): 22/22 lulus. Statistik rawak: Mod Pantas ~60 langkah/permainan; rantaian terpanjang 309 agihan; 0 kitaran; ~4 µs/langkah.

## AI
- `tests/ai/ai.test.ts` — taktik (tembak besar, giliran tambahan), langkah sentiasa sah (property), silap ≤ `maxMistakeLoss`, boleh diulang dengan benih, had nod/masa, kadar silap > 0 untuk semua.
- Web Worker disahkan dalam Chromium (Playwright): Mak Intan mencapai kedalaman 8 dalam had 600 ms dari kedudukan permulaan.
- `npm run sim` — pilihan: `--rules quick|traditional`, `--games N`, `--pairs ladder|all|intan`, `--nodes N`, `--open K`, `--seed S`.

### Kalibrasi terkini (2026-11-29)
Mod Pantas, 40 permainan/pasangan, 30k nod, `--open 4` (menang kiri / kanan):
nurul–rawak 80/18 · raudhah–nurul 93/5 · siti–raudhah 65/30 · paan–siti 45/48 · qayyum–paan 70/30 · balqis–qayyum 50/50 · alia–balqis 53/48 · intan–alia 50/50.

Tradisional, 8 permainan/pasangan, 20k nod, `--open 4` (Mak Intan menang): nurul 100% · raudhah 100% · siti 88% · paan 100% · qayyum 75% · balqis 63% · alia 63%. Purata 74–124 langkah, 3.8–5.3 pusingan.
Kadar silap sebenar: Nurul ~25–33%, Mak Intan ~2–6%.
Tanpa `--open`, pemain pertama menang 100% (lihat DECISIONS.md).
