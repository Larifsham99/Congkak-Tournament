import type { Player } from './board';

/**
 * Event yang dihasilkan oleh enjin. UI memainkan semula event ini sebagai animasi;
 * keadaan papan sentiasa datang daripada enjin, bukan daripada animasi.
 */
export type GameEvent =
  | { type: 'pickup'; pos: number; count: number; relay: boolean; player?: Player }
  | { type: 'sow'; pos: number; player?: Player }
  | { type: 'capture'; player: Player; from: number; target: number; count: number }
  | { type: 'extraTurn'; player: Player }
  | { type: 'turnEnd'; player: Player; reason: TurnEndReason }
  | { type: 'roundEnd'; round: number; houses: [number, number]; collected: [number, number] }
  | { type: 'gameEnd'; winner: Player | 'draw' }
  /** Fasa serentak: pemain ini perlu memilih lubang (permulaan atau selepas sampai ke rumah). */
  | { type: 'simChoose'; players: Player[] }
  | { type: 'simDead'; player: Player; reason: TurnEndReason }
  /** Fasa serentak tamat; `starter` mendapat giliran biasa pertama. */
  | { type: 'simEnd'; starter: Player };

export type TurnEndReason =
  | 'emptyOwn'
  | 'emptyOpponent'
  | 'filledNoRelay'
  | 'capture'
  | 'cycle'
  | 'stepLimit'
  | 'noSeeds';
