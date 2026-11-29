# Seni Bina

```
UI (Svelte) ── arahan ──► Game Controller ◄──► AI Worker
     ▲                         │
     └──── GameEvent[] ────────┤
                               ▼
                    ENJIN PERATURAN (src/engine, TS tulen)
Storage (Dexie) · Audio (Howler) · Progression
```

## Enjin (`src/engine/`)
- `config.ts` — `RulesConfig`, `TRADITIONAL_RULES`, `QUICK_RULES`
- `board.ts` — geometri & indeks
- `events.ts` — `GameEvent` untuk animasi
- `rules.ts` — `createGame`, `legalMoves`, `applyMove`, `startNextRound`
- `simultaneous.ts` — fasa mula serentak: `simulPending`, `simulLegalMoves`, `applySimultaneous(state, {0?: hole, 1?: hole})`
- `advance.ts` — `advance(state, chooser)`: maju satu titik keputusan dalam apa jua fasa (simulasi, ujian, pengawal)
- API tulen: `applyMove(state, hole, { events })` → `{ state, events, extraTurn }`. `events: false` untuk carian AI.
- `GameState` ialah JSON biasa → terus boleh disimpan (save game).

## AI (`src/ai/`)
- `evaluate.ts` — penilaian heuristik (beza rumah, buah di lubang, peluang giliran tambahan, buah terdedah, mobiliti); pemberat per karakter
- `search.ts` — minimax + alpha-beta + iterative deepening + transposition table; had masa & had nod. Skor tepat setiap langkah akar (untuk model silap)
- `personalities.ts` — 8 profil: kedalaman, masa fikir, pemberat, bias gaya (tembak/giliran tambahan), kadar silap, kerugian silap maksimum, variasi, "bermurah hati" apabila mendahului
- `choose.ts` — `chooseFor(state, player, …)` untuk semua fasa (fasa serentak: nilai papan seolah-olah gilirannya sendiri); keputusan akhir: carian → bias gaya → silap munasabah (hanya langkah dalam `maxMistakeLoss`) → variasi
- `worker.ts` + `client.ts` + `protocol.ts` — Web Worker; fallback thread utama
- RNG: `src/services/rng.ts` (berbenih untuk simulasi; `crypto` untuk permainan sebenar & undian)

## Permainan & UI
- `src/game/controller.svelte.ts` — `GameController`: tap → enjin → mainkan event (animasi pada `display`) → stabil → simpan → giliran AI / tunggu manusia. Mula serentak: `picks` dikumpul sehingga semua pemain yang menunggu memilih.
- `src/game/save.ts` — simpan/sambung (`save:current` dalam IndexedDB), disahkan oleh `parseSave` (versi, saiz papan, jumlah buah, karakter)
- `src/game/settings.svelte.ts` — kelajuan animasi (localStorage)
- `src/services/db.ts` — Dexie (jadual `kv`), `requestPersistence()`
- `src/data/characters.ts` — profil paparan 8 karakter
- `src/ui/screens/` — Home, SetupAi, Setup2p, Play · `src/ui/components/` — Board, Pit, Modal, Avatar, RulesPicker
- Navigasi: keadaan `screen` dalam `App.svelte` (tiada router)
- `src/game/progression.ts` — profil, XP/level (`xpForNext = 100 + 50·(L−1)`), bintang (beza ≥20/≥40), unlock karakter (tewaskan sebelumnya), unlock tema, misi harian, lencana, leaderboard tempatan, sejarah (100 terakhir). Tulen & diuji.
- `src/game/progress.svelte.ts` — kedai reaktif + simpan (Dexie `profile`, debounce 250 ms), baris gilir pop-up ganjaran
- `src/game/feedback.svelte.ts` — bunyi, ekspresi avatar, dialog karakter (dihadkan 1 setiap 3.5 s), petua kali pertama
- `src/services/audio.ts` — Web Audio: kesan bunyi sintesis + muzik latar pentatonik; satu konteks, satu gelung muzik, bunyi buah dihadkan kadar
- `src/data/` — `characters`, `avatars` (rupa SVG parametrik), `dialog`, `themes` (10), `achievements` (16), `missions`
- Skrin: Home (hab), Opponents (Pilih Sendiri / Undian Rawak / Roda Bertuah / Sejarah), Levels, Profile, Scoreboard, Themes, Achievements, Settings, Tutorial, Setup2p, Play
- Komponen: Avatar (ilustrasi SVG + 7 ekspresi), Wheel (keputusan `secureInt` sebelum animasi), CharIntro (kesan Boss), RewardPopups, RulesSheet, ScreenHeader, Modal, Board, Pit
- PWA: `registerSW` (prompt kemas kini), ikon PNG 192/512/maskable/apple-touch

## Indeks papan (N = 7)
```
        P1:  8   9  10  11  12  13  14
 rumah P0 [7]                        [15] rumah P1
        P0:  6   5   4   3   2   1   0
```
Agihan ke indeks menaik (ikut jam). Bertentangan: `2N − i` (0↔14, 6↔8).
UI memaparkan P0 di bawah (kanan→kiri) dan P1 di atas (kiri→kanan).

## Struktur dirancang
`src/ai/`, `src/game/`, `src/data/`, `src/services/`, `src/ui/{components,screens,themes,assets}`, `src/i18n/`, `scripts/`, `tests/{engine,ai,e2e}`.
