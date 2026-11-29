# Peraturan Congkak (dilaksanakan)

Varian lalai: **tradisional** (`TRADITIONAL_RULES` dalam `src/engine/config.ts`). Diluluskan pemilik projek pada 2026-11-29.

| Perkara | Peraturan | Konfigurasi |
|---|---|---|
| Papan | 7 lubang setiap pemain + 1 rumah setiap pemain (di kiri pemain) | `holesPerSide` |
| Buah | 7 setiap lubang (98 jumlah) | `seedsPerHole` |
| Giliran | Bergilir; Pemain 1 (indeks 0) mula pusingan pertama | `firstPlayer` |
| Arah | Ikut jam: lubang sendiri → rumah sendiri → lubang lawan. Rumah lawan dilangkau. Lubang asal tidak dilangkau pada pusingan papan | — |
| Akhir di rumah sendiri | Giliran tambahan | — |
| Akhir di lubang berisi (mana-mana sebelah) | **Main bersambung**: angkat semua buah lubang itu, teruskan agihan | `relaySowing` |
| Akhir di lubang kosong sendiri | **Tembak** buah lubang bertentangan + buah terakhir → rumah, **jika** buah telah melepasi rumah sendiri dalam langkah itu dan lubang bertentangan berisi. Jika tidak, giliran tamat | `captureRequiresLap` |
| Akhir di lubang kosong lawan | Giliran tamat ("mati") | — |
| Pusingan tamat | Apabila pemain yang perlu bergerak tiada buah di lubangnya. Baki buah di lubang masuk ke rumah pemiliknya | — |
| Pusingan baharu | Setiap pemain isi lubang 7 sebiji dari rumah, bermula lubang pertama mengikut arah agihan. Lubang yang tidak dapat diisi penuh **hangus** (dilangkau semua pemain). Baki kekal di rumah. Pemain yang ketinggalan mula dahulu; seri → bergilir | `multiRound` |
| Menang | Lawan tidak dapat mengisi walau satu lubang. Had keselamatan `maxRounds` (30): selepas itu rumah lebih banyak menang | `maxRounds` |
| Mod Pantas | Satu pusingan; rumah lebih banyak menang; sama = seri | `QUICK_RULES` |

## Kes keselamatan
- **Kitaran main bersambung**: jika keadaan (kedudukan + papan) berulang dalam satu langkah, giliran tamat (`reason: 'cycle'`). Tiada kes ditemui dalam simulasi rawak (700 permainan), tetapi dijamin tidak tersekat.
- **Had langkah**: `MAX_SOW_STEPS` = 100 000 buah per langkah (`reason: 'stepLimit'`).

## Belum dilaksana (pilihan masa depan)
- Mula serentak (tradisional) — memerlukan input masa nyata kedua-dua pemain.
