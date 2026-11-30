# CONGKAK LEGEND

Permainan congkak tradisional Melayu — premium, mesra keluarga & boleh dimainkan **tanpa internet**.
Oleh **MAWAR IKHLAS DIGITAL**.

▶️ **Main:** https://larifsham99.github.io/Congkak-Tournament/

## Pasang di telefon
1. Buka pautan di atas dalam Chrome (Android) atau Safari (iPhone).
2. Android: menu ⋮ → *Install app*. iPhone: butang Kongsi → *Add to Home Screen*.
3. Selepas dibuka sekali dengan internet, permainan berfungsi sepenuhnya secara offline.

## Ciri
Lawan 8 karakter AI (Mak Intan — Ratu Congkak sebagai BOSS), Dua Pemain satu peranti, Roda Bertuah & undian rawak,
Level & Cabaran, XP/lencana/misi harian, 10 tema papan, tutorial interaktif, audio, simpan & sambung automatik.

## Pembangunan
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # ujian unit
npm run e2e      # ujian E2E (Playwright)
npm run build    # build PWA ke dist/
```
Panduan lanjut: `CLAUDE.md` dan folder `docs/`.

## Deploy
GitHub Actions (`.github/workflows/deploy.yml`) membina, menguji & menerbitkan ke GitHub Pages pada setiap push
ke `main` atau `claude/gifted-darwin-qdppzf`. Prasyarat sekali sahaja: **Settings → Pages → Source: GitHub Actions**.
Laluan asas ditetapkan melalui `VITE_BASE` (lalai `/`).
