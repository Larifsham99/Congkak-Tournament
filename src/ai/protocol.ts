import type { Player } from '../engine/board';
import type { GameState } from '../engine/rules';
import type { AiDecision } from './choose';
import type { CharacterId } from './personalities';

export interface AiRequest {
  id: number;
  state: GameState;
  character: CharacterId;
  /** Pemain yang dikawal AI (penting semasa fasa serentak). */
  player: Player;
  seed?: number;
}

export type AiResponse =
  | { id: number; ok: true; decision: AiDecision }
  | { id: number; ok: false; error: string };
