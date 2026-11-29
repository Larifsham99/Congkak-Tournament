import type { Player } from './board';

/**
 * Event yang dihasilkan oleh enjin. UI memainkan semula event ini sebagai animasi;
 * keadaan papan sentiasa datang daripada enjin, bukan daripada animasi.
 */
export type GameEvent =
  | { type: 'pickup'; pos: number; count: number; relay: boolean }
  | { type: 'sow'; pos: number }
  | { type: 'capture'; player: Player; from: number; target: number; count: number }
  | { type: 'extraTurn'; player: Player }
  | { type: 'turnEnd'; player: Player; reason: TurnEndReason }
  | { type: 'roundEnd'; round: number; houses: [number, number]; collected: [number, number] }
  | { type: 'gameEnd'; winner: Player | 'draw' };

export type TurnEndReason =
  | 'emptyOwn'
  | 'emptyOpponent'
  | 'filledNoRelay'
  | 'capture'
  | 'cycle'
  | 'stepLimit';
