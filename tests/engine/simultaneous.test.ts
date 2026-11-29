import { describe, expect, it } from 'vitest';
import {
  applySimultaneous,
  countAll,
  createGame,
  type GameState,
  houseSeeds,
  legalMoves,
  simulLegalMoves,
  simulPending,
} from '../../src/engine';
import { stateWith } from './helpers';

/** Keadaan fasa serentak dengan papan tertentu; kedua-dua pemain menunggu pilihan. */
function simulWith(seeds: Record<number, number>): GameState {
  const s = stateWith(seeds);
  s.phase = 'simultaneous';
  s.simul = {
    hands: [0, 0],
    pos: [0, 0],
    status: ['choose', 'choose'],
    passedHouse: [false, false],
    deadAt: [-1, -1],
    tick: 0,
  };
  return s;
}

describe('mula serentak (pusingan 1)', () => {
  it('permainan tradisional bermula dengan kedua-dua pemain memilih', () => {
    const s = createGame();
    expect(s.phase).toBe('simultaneous');
    expect(simulPending(s)).toEqual([0, 1]);
    expect(simulLegalMoves(s, 0)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(simulLegalMoves(s, 1)).toEqual([8, 9, 10, 11, 12, 13, 14]);
    expect(legalMoves(s)).toEqual([]);
  });

  it('kedua-dua sampai ke rumah serentak → kedua-duanya memilih lagi', () => {
    const r = applySimultaneous(createGame(), { 0: 0, 1: 8 });
    expect(r.pending).toEqual([0, 1]);
    expect(r.state.board).toEqual([0, 8, 8, 8, 8, 8, 8, 1, 0, 8, 8, 8, 8, 8, 8, 1]);
    expect(r.events.at(-1)).toEqual({ type: 'simChoose', players: [0, 1] });
    expect(countAll(r.state)).toBe(98);
  });

  it('menolak pilihan yang tiada / tidak sah / tidak diperlukan', () => {
    const s = createGame();
    expect(() => applySimultaneous(s, { 0: 0 })).toThrow();
    expect(() => applySimultaneous(s, { 0: 8, 1: 8 })).toThrow();
    const r = applySimultaneous(simulWith({ 6: 2, 14: 9, 3: 0 }), { 0: 6, 1: 14 });
    // P0 mati dahulu; P1 masih mengagih → tiada lagi yang perlu memilih kecuali kalau sampai rumah.
    expect(r.pending).toEqual([]);
    expect(() => applySimultaneous(r.state, { 0: 0 })).toThrow();
  });

  it('pemain yang mati dahulu mendapat giliran biasa pertama', () => {
    const r = applySimultaneous(simulWith({ 6: 2, 14: 5 }), { 0: 6, 1: 14 });
    expect(r.events.filter((e) => e.type === 'simDead')).toEqual([
      { type: 'simDead', player: 0, reason: 'emptyOpponent' },
      { type: 'simDead', player: 1, reason: 'emptyOpponent' },
    ]);
    expect(r.state.phase).toBe('playing');
    expect(r.state.simul).toBeNull();
    expect(r.state.current).toBe(0);
    expect(r.events.at(-1)).toEqual({ type: 'simEnd', starter: 0 });
    expect(r.state.board.slice(0, 4)).toEqual([1, 1, 1, 1]);
    expect(houseSeeds(r.state, 0)).toBe(1);
    expect(houseSeeds(r.state, 1)).toBe(1);
  });

  it('mati pada detik sama & rumah sama → firstPlayer mula', () => {
    const r = applySimultaneous(simulWith({ 6: 2, 14: 2 }), { 0: 6, 1: 14 });
    expect(r.state.current).toBe(0);
    expect(r.state.board[0]).toBe(1);
    expect(r.state.board[8]).toBe(1);
  });

  it('agihan bergilir susunan setiap detik (adil)', () => {
    const r = applySimultaneous(createGame(), { 0: 0, 1: 8 });
    const order = r.events
      .filter((e) => e.type === 'sow')
      .map((e) => (e as { player: number }).player);
    expect(order.slice(0, 4)).toEqual([0, 1, 1, 0]);
  });

  it('tidak mengubah keadaan input & boleh disimpan sebagai JSON', () => {
    const s = createGame();
    const before = JSON.stringify(s);
    const r = applySimultaneous(s, { 0: 3, 1: 10 });
    expect(JSON.stringify(s)).toBe(before);
    const restored = JSON.parse(JSON.stringify(r.state)) as GameState;
    expect(restored).toEqual(r.state);
  });
});
