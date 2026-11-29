# Peraturan Congkak (dilaksanakan)

Varian lalai: **tradisional** (`TRADITIONAL_RULES` dalam `src/engine/config.ts`). Diluluskan pemilik projek pada 2026-11-29.

| Perkara | Peraturan | Konfigurasi |
|---|---|---|
| Papan | 7 lubang setiap pemain + 1 rumah setiap pemain (di kiri pemain) | `holesPerSide` |
| Buah | 7 setiap lubang (98 jumlah) | `seedsPerHole` |
| Pusingan 1 | **Mula serentak** (lihat bawah) | `simultaneousStart` |
| Giliran | Bergilir selepas fasa serentak; tanpa serentak, `firstPlayer` mula | `firstPlayer` |
| Arah | Ikut jam: lubang sendiri → rumah sendiri → lubang lawan. Rumah lawan dilangkau. Lubang asal tidak dilangkau pada pusingan papan | — |
| Akhir di rumah sendiri | Giliran tambahan | — |
| Akhir di lubang berisi (mana-mana sebelah) | **Main bersambung**: angkat semua buah lubang itu, teruskan agihan | `relaySowing` |
| Akhir di lubang kosong sendiri | **Tembak** buah lubang bertentangan + buah terakhir → rumah, **jika** buah telah melepasi rumah sendiri dalam langkah itu dan lubang bertentangan berisi. Jika tidak, giliran tamat | `captureRequiresLap` |
| Akhir di lubang kosong lawan | Giliran tamat ("mati") | — |
| Pusingan tamat | Apabila pemain yang perlu bergerak tiada buah di lubangnya. Baki buah di lubang masuk ke rumah pemiliknya | — |
| Pusingan baharu | Setiap pemain isi lubang 7 sebiji dari rumah, bermula lubang pertama mengikut arah agihan. Lubang yang tidak dapat diisi penuh **hangus** (dilangkau semua pemain). Baki kekal di rumah. Pemain yang ketinggalan mula dahulu; seri → bergilir | `multiRound` |
| Menang | Lawan tidak dapat mengisi walau satu lubang. Had keselamatan `maxRounds` (30): selepas itu rumah lebih banyak menang | `maxRounds` |
| Mod Pantas | Satu pusingan; rumah lebih banyak menang; sama = seri | `QUICK_RULES` |

## Mula serentak (pusingan 1) — diluluskan pemilik 2026-11-29 (pilihan A)
Sebab: dalam giliran bergilir, pemain pertama boleh mengumpul 60–85/98 buah pada giliran pertama.
1. Kedua-dua pemain memilih satu lubang sendiri pada masa yang sama.
2. Buah diagih serentak, satu buah setiap pemain setiap detik. Susunan dalam detik bergilir (P0 dahulu pada detik genap, P1 dahulu pada detik ganjil).
3. Setiap pemain mengikut peraturan biasa secara berasingan: main bersambung, tembak (selepas lepasi rumah sendiri), mati.
4. Buah terakhir di rumah sendiri → agihan semua berhenti seketika; pemain itu memilih lubang baharu (jika kedua-duanya, kedua-duanya memilih).
5. Pemain yang perlu memilih tetapi lubangnya sudah dikosongkan lawan → mati.
6. Apabila kedua-duanya mati, **pemain yang mati dahulu** mendapat giliran biasa pertama. *(Tafsiran kami — sumber berbeza.)*
7. Mati pada detik sama → pemain dengan buah rumah lebih sedikit; sama → `firstPlayer`.
8. Pusingan 2 dan seterusnya: bergilir biasa, yang ketinggalan mula.

Rujukan: Board Game Arena (Congkak) — pusingan pertama serentak; yang kalah pusingan sebelumnya mula pusingan berikutnya.

## Kes keselamatan
- **Kitaran main bersambung**: jika keadaan (kedudukan + papan) berulang dalam satu langkah, giliran tamat (`reason: 'cycle'`). Tiada kes ditemui dalam simulasi rawak (700 permainan), tetapi dijamin tidak tersekat.
- **Had langkah**: `MAX_SOW_STEPS` = 100 000 buah per langkah (`reason: 'stepLimit'`).

