/**
 * Klien AI untuk UI. Menggunakan Web Worker; jika tidak tersedia, berjalan di thread utama.
 */
import type { Player } from '../engine/board';
import type { GameState } from '../engine/rules';
import { randomSeed, seededRng } from '../services/rng';
import { type AiDecision, chooseFor } from './choose';
import { AI_PROFILES, type CharacterId } from './personalities';
import type { AiRequest, AiResponse } from './protocol';

export class AiClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<
    number,
    { resolve: (d: AiDecision) => void; reject: (e: Error) => void }
  >();

  constructor() {
    if (typeof Worker === 'undefined') return;
    try {
      this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      this.worker.onmessage = (e: MessageEvent<AiResponse>) => {
        const p = this.pending.get(e.data.id);
        if (!p) return;
        this.pending.delete(e.data.id);
        if (e.data.ok) p.resolve(e.data.decision);
        else p.reject(new Error(e.data.error));
      };
    } catch {
      this.worker = null;
    }
  }

  /** Minta AI memilih langkah untuk `player` (lalai: pemain semasa) dalam `state`. */
  think(
    state: GameState,
    character: CharacterId,
    player: Player = state.current,
  ): Promise<AiDecision> {
    if (!this.worker) {
      return Promise.resolve(
        chooseFor(state, player, AI_PROFILES[character], seededRng(randomSeed())),
      );
    }
    const id = this.nextId++;
    const req: AiRequest = { id, state, character, player };
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker?.postMessage(req);
    });
  }

  dispose(): void {
    this.worker?.terminate();
    this.worker = null;
    for (const p of this.pending.values()) p.reject(new Error('AI dihentikan'));
    this.pending.clear();
  }
}
