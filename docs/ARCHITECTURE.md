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
- API tulen: `applyMove(state, hole, { events })` → `{ state, events, extraTurn }`. `events: false` untuk carian AI.
- `GameState` ialah JSON biasa → terus boleh disimpan (save game).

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
