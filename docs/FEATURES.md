# Status Ciri

| Urutan | Fasa | Status |
|---|---|---|
| 1 | Audit & perancangan | ✅ Diluluskan 2026-11-29 |
| 2 | Setup + enjin peraturan + PWA asas | ✅ Siap (diuji) |
| 3 | AI tanpa UI + simulasi/kalibrasi + mula serentak | ✅ Siap (diuji) |
| 4 | Gameplay MVP (papan, 2P, lawan AI, animasi, save/resume) | ✅ Siap (diuji) |
| 5 | Karakter + sistem undian (rawak, roda, pilih, sejarah) | ⏳ Seterusnya |
| 6 | Progression (XP, level, unlock, pencapaian, profil, scoreboard) | — |
| 7 | Visual premium (10 tema, ilustrasi SVG, VFX) | — |
| 8 | Pengalaman (tutorial, pop-up, audio, tetapan) | — |
| 9 | Offline penuh + finalisasi | — |

## Siap
- Enjin peraturan tradisional boleh dikonfigurasi (main bersambung, tembak selepas lepasi rumah, pelbagai pusingan, lubang hangus, Mod Pantas)
- Pengesan kitaran & had langkah
- Event untuk animasi; keadaan JSON boleh disimpan
- PWA asas: manifest, service worker (precache), dibuka offline (disahkan Playwright)
- AI: alpha-beta + iterative deepening + TT dalam Web Worker; 8 personaliti; silap munasabah & bermurah hati; skrip simulasi AI lawan AI
- Mula serentak pusingan 1 (tradisional) + AI yang menimbang pilihan lawan dalam fasa serentak
- Gameplay MVP: menu utama, pilih lawan (8 kad karakter), mod dua pemain (nama, putar paparan atas), peraturan Tradisional/Pantas
- Papan kayu responsif, buah, sorotan langkah sah, penanda genggaman, animasi agihan (Normal/Laju/Kilat + langkau), toast tembak/giliran tambahan/mati
- Modal pusingan tamat (amaran lubang hangus) & keputusan; menu jeda (sambung/mula semula/keluar)
- Simpan automatik & sambung permainan (IndexedDB); indikator luar talian
