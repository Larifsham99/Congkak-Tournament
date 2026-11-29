# Status Ciri — v1.0.0

| Fasa | Skop | Status |
|---|---|---|
| 1 | Audit & perancangan | ✅ |
| 2 | Enjin peraturan tradisional + mula serentak | ✅ diuji (unit + property) |
| 3 | AI (alpha-beta, 8 personaliti, Worker, simulasi) | ✅ diuji + dikalibrasi |
| 4 | Gameplay: papan, 2P, lawan AI, animasi, save/resume | ✅ diuji (unit + E2E) |
| 5 | Undian: rawak, Roda Bertuah, pilih sendiri, sejarah, kecuali, mod bebas | ✅ E2E |
| 6 | Visual: 10 tema, ilustrasi SVG 8 karakter × 7 ekspresi, 8 avatar pemain, kesan Boss, confetti | ✅ semakan visual |
| 7 | Progression: XP/level, bintang, unlock karakter & tema, 16 lencana, misi harian, profil, scoreboard, leaderboard tempatan, sejarah | ✅ unit + E2E |
| 8 | Pengalaman: tutorial interaktif 10 langkah, peraturan dalam permainan, petua kali pertama, dialog karakter, audio + muzik, tetapan | ✅ E2E |
| 9 | Offline: PWA, precache semua aset (termasuk Worker AI & fon), IndexedDB, prompt kemas kini, storan kekal | ✅ disahkan offline |
| 10 | Finalisasi: ujian, lint, dokumentasi | ✅ |

## Senarai ciri
- **Mod:** Lawan AI (8 karakter), Dua Pemain satu peranti (putar paparan atas), Tradisional (pelbagai pusingan, lubang hangus) & Pantas
- **Karakter:** Cik Nurul, Cik Raudhah, Cik Siti, Bro Paan, Bro Qayyum, Cik Balqis, Mek Alia, Mak Intan (BOSS) — personaliti AI, dialog, ekspresi, rekod
- **Pilih lawan:** Pilih Sendiri (kad + kunci), Undian Rawak (adil), Roda Bertuah (adil, kesan Boss), Sejarah (kiraan, paling kerap, kecualikan, mod bebas)
- **Level 1–9:** Kenali Congkak (tutorial) + 8 cabaran karakter, bintang 1–3
- **Ganjaran:** XP & level, mata ganjaran 💰, 16 lencana, 3 misi harian, unlock karakter & tema, pop-up ganjaran
- **Profil:** nama, avatar, statistik, karakter ditewaskan, lencana, tema, reset dengan pengesahan
- **Scoreboard:** statistik peribadi, leaderboard tempatan (dilabel bukan global), sejarah perlawanan
- **Tema (10):** Traditional Kayu, Kampung Melayu, Pastel Dream, Tropical Paradise, Batik Heritage, Modern Neon, Cute Cartoon, Dark Premium, Royal Gold, Ramadan Special
- **Pop-up:** selamat datang, tutorial, peraturan, pengenalan karakter, Boss challenge, jeda, pengesahan keluar, pusingan tamat, keputusan + ganjaran, Mak Intan tewas, level/lencana/tema/karakter dibuka, reset data
- **Audio:** bunyi butang, buah, angkat, tembak, giliran tambahan, mati, menang, kalah, roda, Boss, pencapaian; muzik latar; kawalan utama/muzik/bunyi/senyap
- **Tetapan:** audio, kelajuan animasi, kurangkan kesan, ulang tutorial, status aplikasi (talian, data, storan kekal, versi), padam semua data

## Belum dibuat / had
- Mula serentak masa nyata (kedua-dua pemain sebenar mengagih serentak dengan tangan) — kita gunakan model detik bergilir
- Animasi buah "terbang" antara lubang (kiraan berubah satu per satu)
- Ilustrasi oleh pelukis profesional (kini SVG parametrik)
- Tiada multiplayer dalam talian / leaderboard global (sengaja — offline-first)
