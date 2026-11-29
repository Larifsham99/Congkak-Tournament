import { describe, expect, it } from 'vitest';
import {
  applyMove,
  countAll,
  createGame,
  houseSeeds,
  legalMoves,
  QUICK_RULES,
  startNextRound,
  TRADITIONAL_RULES,
} from '../../src/engine';
import { stateWith } from './helpers';

/** Giliran bergilir sejak awal (tanpa mula serentak) untuk ujian peraturan asas. */
const TURN = { ...TRADITIONAL_RULES, simultaneousStart: false };

// Indeks (7 lubang): P0 lubang 0–6, rumah P0 = 7, P1 lubang 8–14, rumah P1 = 15.

describe('permulaan', () => {
  it('papan tradisional: 7×7 setiap pemain, rumah kosong, 98 buah', () => {
    const s = createGame(TURN);
    expect(s.board).toEqual([7, 7, 7, 7, 7, 7, 7, 0, 7, 7, 7, 7, 7, 7, 7, 0]);
    expect(countAll(s)).toBe(98);
    expect(legalMoves(s)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(createGame().phase).toBe('simultaneous'); // tradisional: mula serentak
  });

  it('menolak konfigurasi tidak sah', () => {
    expect(() => createGame({ ...TRADITIONAL_RULES, holesPerSide: 1 })).toThrow();
  });
});

describe('agihan', () => {
  it('buah terakhir di rumah sendiri → giliran tambahan', () => {
    const r = applyMove(createGame(TURN), 0);
    expect(r.state.board.slice(0, 8)).toEqual([0, 8, 8, 8, 8, 8, 8, 1]);
    expect(r.extraTurn).toBe(true);
    expect(r.state.current).toBe(0);
    expect(r.events.some((e) => e.type === 'extraTurn')).toBe(true);
  });

  it('melangkau rumah lawan', () => {
    const s = stateWith({ 6: 9, 9: 1 });
    const r = applyMove(s, 6);
    expect(r.state.board[15]).toBe(0);
    // 7,8,9..14 (8 buah), langkau 15, buah ke-9 di lubang 0.
    expect(r.state.board[0]).toBe(0); // ditembak (lubang 0 kosong sebelum ini)
  });

  it('lubang lawan kosong → giliran tamat (mati)', () => {
    const s = stateWith({ 6: 2, 10: 1 });
    const r = applyMove(s, 6);
    expect(r.state.board[7]).toBe(1);
    expect(r.state.board[8]).toBe(1);
    expect(r.state.current).toBe(1);
    expect(r.events.at(-1)).toMatchObject({ type: 'turnEnd', reason: 'emptyOpponent' });
  });

  it('main bersambung: lubang berisi → angkat semua & teruskan', () => {
    const s = stateWith({ 6: 2, 8: 3 });
    const r = applyMove(s, 6);
    expect(r.state.board[8]).toBe(0);
    expect(r.state.board.slice(9, 13)).toEqual([1, 1, 1, 1]);
    expect(r.events).toContainEqual({ type: 'pickup', pos: 8, count: 4, relay: true });
    expect(r.state.current).toBe(1);
  });

  it('tanpa main bersambung (konfigurasi): lubang berisi menamatkan giliran', () => {
    const s = stateWith({ 6: 2, 8: 3 }, { config: { relaySowing: false } });
    const r = applyMove(s, 6);
    expect(r.state.board[8]).toBe(4);
    expect(r.state.current).toBe(1);
    expect(r.events.at(-1)).toMatchObject({ reason: 'filledNoRelay' });
  });

  it('melangkau lubang hangus', () => {
    const s = stateWith({ 6: 2, 10: 1 }, { burnt: [8] });
    const r = applyMove(s, 6);
    expect(r.state.board[8]).toBe(0);
    expect(r.state.board[9]).toBe(1);
  });
});

describe('tembak', () => {
  it('lubang sendiri kosong sebelum lepasi rumah → tiada tembak (tradisional)', () => {
    const s = stateWith({ 5: 1, 8: 4 });
    const r = applyMove(s, 5);
    expect(r.state.board[6]).toBe(1);
    expect(r.state.board[8]).toBe(4);
    expect(r.events.at(-1)).toMatchObject({ reason: 'emptyOwn' });
  });

  it('tembak serta-merta jika captureRequiresLap = false', () => {
    const s = stateWith({ 5: 1, 8: 4 }, { config: { captureRequiresLap: false } });
    const r = applyMove(s, 5);
    expect(r.state.board[6]).toBe(0);
    expect(r.state.board[8]).toBe(0);
    expect(houseSeeds(r.state, 0)).toBe(5);
  });

  it('selepas lepasi rumah sendiri → tembak lubang bertentangan', () => {
    // 9 buah dari lubang 6: 7,8..14, langkau 15, 0. Lubang 0 bertentangan 14.
    const s = stateWith({ 6: 9, 14: 2 });
    const r = applyMove(s, 6);
    expect(r.events).toContainEqual({ type: 'capture', player: 0, from: 0, target: 14, count: 4 });
    expect(houseSeeds(r.state, 0)).toBe(5);
    expect(r.state.board[14]).toBe(0);
  });

  it('lubang bertentangan kosong → tiada tembak', () => {
    const s = stateWith({ 5: 1, 9: 1 }, { config: { captureRequiresLap: false } });
    const r = applyMove(s, 5);
    expect(r.state.board[6]).toBe(1);
    expect(houseSeeds(r.state, 0)).toBe(0);
    expect(r.events.at(-1)).toMatchObject({ reason: 'emptyOwn' });
  });

  it('Pemain 1 menembak ke arah lubang Pemain 0', () => {
    // P1 lubang 14 dengan 9 buah: 15, 0..6 (7), langkau 7, 8. Lubang 8 bertentangan 6.
    const s = stateWith({ 14: 9, 3: 1 }, { current: 1 });
    const r = applyMove(s, 14);
    expect(r.events).toContainEqual({ type: 'capture', player: 1, from: 8, target: 6, count: 2 });
    expect(houseSeeds(r.state, 1)).toBe(3);
    expect(r.state.board[7]).toBe(0);
  });
});

describe('pusingan & tamat permainan', () => {
  it('pemain seterusnya tiada buah → pusingan tamat, baki ke rumah pemilik', () => {
    const s = stateWith({ 0: 1, 3: 2, 7: 50, 15: 45 });
    const r = applyMove(s, 0);
    expect(r.state.phase).toBe('roundOver');
    expect(houseSeeds(r.state, 0)).toBe(53);
    expect(r.state.nextRoundStarter).toBe(1); // yang ketinggalan mula dahulu
    expect(countAll(r.state)).toBe(98);
  });

  it('pusingan baharu: isi lubang, baki tidak cukup → lubang hangus', () => {
    const s = stateWith({ 0: 1, 7: 52, 15: 45 });
    const r = applyMove(s, 0);
    const next = startNextRound(r.state);
    expect(next.round).toBe(2);
    expect(next.current).toBe(1);
    expect(next.board.slice(0, 8)).toEqual([7, 7, 7, 7, 7, 7, 7, 4]);
    expect(next.board.slice(8, 16)).toEqual([7, 7, 7, 7, 7, 7, 0, 3]);
    expect(next.burnt[14]).toBe(true);
    expect(legalMoves(next)).toEqual([8, 9, 10, 11, 12, 13]);
  });

  it('pemain tidak dapat isi satu lubang pun → kalah', () => {
    const s = stateWith({ 0: 1, 7: 92, 15: 5 });
    const r = applyMove(s, 0);
    expect(r.state.phase).toBe('gameOver');
    expect(r.state.winner).toBe(0);
  });

  it('Mod Pantas: satu pusingan, rumah lebih banyak menang; seri dikesan', () => {
    const s = stateWith({ 0: 1, 7: 48, 15: 49 }, { config: { ...QUICK_RULES } });
    const r = applyMove(s, 0);
    expect(r.state.phase).toBe('gameOver');
    expect(r.state.winner).toBe('draw');
  });
});

describe('keselamatan', () => {
  it('menolak langkah tidak sah', () => {
    const s = createGame(TURN);
    expect(() => applyMove(s, 8)).toThrow(); // lubang lawan
    expect(() => applyMove(createGame(), 0)).toThrow(); // fasa serentak
    expect(() => applyMove(s, 7)).toThrow(); // rumah
    const empty = stateWith({ 1: 3, 9: 1 });
    expect(() => applyMove(empty, 0)).toThrow(); // lubang kosong
  });

  it('tidak mengubah keadaan input', () => {
    const s = createGame(TURN);
    const before = JSON.stringify(s);
    applyMove(s, 3);
    expect(JSON.stringify(s)).toBe(before);
  });

  it('keadaan boleh disimpan sebagai JSON dan disambung semula', () => {
    const s = applyMove(createGame(TURN), 0).state;
    const restored = JSON.parse(JSON.stringify(s));
    expect(applyMove(restored, 2).state).toEqual(applyMove(s, 2).state);
  });
});
