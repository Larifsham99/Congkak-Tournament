import type { Player } from './board';
import type { GameEvent } from './events';
import { applyMove, type GameState, legalMoves, type MoveOptions, startNextRound } from './rules';
import {
  applySimultaneous,
  type SimulChoices,
  simulLegalMoves,
  simulPending,
} from './simultaneous';

/** Fungsi yang memilih lubang untuk `player` daripada `legal`. */
export type Chooser = (s: GameState, player: Player, legal: number[]) => number;

/**
 * Majukan permainan satu titik keputusan, apa pun fasanya:
 * serentak (semua pemain yang menunggu memilih), bermain biasa, atau mula pusingan baharu.
 * Digunakan oleh simulasi, ujian dan pengawal permainan.
 */
export function advance(
  s: GameState,
  choose: Chooser,
  opts: MoveOptions = {},
): { state: GameState; events: GameEvent[] } {
  switch (s.phase) {
    case 'simultaneous': {
      const choices: SimulChoices = {};
      for (const p of simulPending(s)) choices[p] = choose(s, p, simulLegalMoves(s, p));
      const r = applySimultaneous(s, choices, opts);
      return { state: r.state, events: r.events };
    }
    case 'playing': {
      const r = applyMove(s, choose(s, s.current, legalMoves(s)), opts);
      return { state: r.state, events: r.events };
    }
    case 'roundOver':
      return { state: startNextRound(s), events: [] };
    case 'gameOver':
      throw new Error('Permainan sudah tamat');
  }
}
