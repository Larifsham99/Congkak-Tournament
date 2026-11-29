# Ujian

- `npm test` — Vitest. `tests/engine/rules.test.ts` (kes peraturan khusus), `tests/engine/properties.test.ts` (fast-check: jumlah buah tetap, tiada nilai negatif, lubang hangus kosong, giliran betul, permainan sentiasa tamat — semua konfigurasi).
- `tests/engine/helpers.ts` → `stateWith({indeks: buah}, {current, config, burnt})` untuk membina papan ujian.
- `npm run stats` — statistik permainan rawak (purata langkah, rantaian terpanjang, kitaran).
- Offline: `npm run build && npm run preview`, kemudian Playwright `context.setOffline(true)` + reload.

Keputusan terkini (2026-11-29): 22/22 lulus. Statistik rawak: Mod Pantas ~60 langkah/permainan; rantaian terpanjang 309 agihan; 0 kitaran; ~4 µs/langkah.

## Ringkasan v1.0.0
- `npm test`: 52 ujian (enjin, mula serentak, AI, pengawal, save, progression) — lulus
- `npm run e2e`: aliran penuh pada Pixel 7 — lulus
- `npm run check` & `npm run lint`: 0 ralat
- Offline (build produksi): app, AI (Worker), fon dan permainan berfungsi tanpa internet

## Progression
- `tests/game/progression.test.ts` — level/XP, bintang, unlock karakter, Mak Intan → Royal Gold, leaderboard 2P, misi harian deterministik & dituntut sekali, migrasi profil.

## Permainan & UI
- `tests/game/controller.test.ts` — pengawal: 2P serentak hingga tamat, lawan AI hingga tamat, kunci semasa animasi, pengesahan save.
- `npm run e2e` (`tests/e2e/smoke.cjs`) — telefon (Pixel 7): modal selamat datang → tutorial 10 langkah (termasuk demo tekan lubang) → 2P mula serentak & keluar → Roda Bertuah + Mod bebas → lawan Mak Intan (Pantas) hingga tamat dengan muat semula + sambung → pop-up ganjaran → sejarah di Scoreboard → semua skrin lain; semak tiada limpahan mendatar & tiada ralat konsol. Gagal → `e2e-failure.png`.
- Disemak secara visual (screenshot telefon & desktop): menu, pilih lawan, papan semasa animasi, modal pusingan tamat.

## AI
- `tests/engine/simultaneous.test.ts` — fasa mula serentak (pilihan, giliran tambahan serentak, siapa mula, pemecah seri, susunan adil, JSON).
- `tests/ai/ai.test.ts` — taktik (tembak besar, giliran tambahan), langkah sentiasa sah (property), silap ≤ `maxMistakeLoss`, boleh diulang dengan benih, had nod/masa, kadar silap > 0 untuk semua.
- Web Worker disahkan dalam Chromium (Playwright): Mak Intan mencapai kedalaman 8 dalam had 600 ms dari kedudukan permulaan.
- `npm run sim` — pilihan: `--rules quick|traditional`, `--games N`, `--pairs ladder|all|intan|self`, `--nodes N`, `--open K`, `--seed S`.

### Kalibrasi terkini (2026-11-29, dengan mula serentak)
Tradisional, 10 permainan/pasangan, 20k nod (menang kiri / kanan; "pemula" = giliran biasa pertama):
- Tangga: nurul–rawak 80/20 · raudhah–nurul 100/0 · siti–raudhah 100/0 · paan–siti 30/70 · qayyum–paan 80/20 · balqis–qayyum 70/30 · alia–balqis 60/40 · intan–alia 70/30
- Mak Intan menang: nurul 100% · raudhah 90% · siti 90% · paan 100% · qayyum 60% · balqis 60% · alia 70%
- Sesama sendiri, pemula menang: siti 50% · qayyum 40% · intan 30% (tiada kelebihan pemula)
- Mod Pantas sesama sendiri, pemula menang: siti 80% · qayyum 85% · intan 100%
- Kadar silap sebenar: Nurul ~26–36%, Mak Intan ~3–4%
- Panjang: 69–437 langkah, 3–17 pusingan (permainan sesama kuat lebih panjang)
- Browser (Chromium, Worker): Mak Intan memilih lubang fasa serentak dalam ~270 ms
