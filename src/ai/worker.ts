/// <reference lib="webworker" />
/** Web Worker AI — carian berjalan di luar thread UI supaya permainan kekal lancar. */
import { randomSeed, seededRng } from '../services/rng';
import { chooseMove } from './choose';
import { AI_PROFILES } from './personalities';
import type { AiRequest, AiResponse } from './protocol';

self.onmessage = (e: MessageEvent<AiRequest>) => {
  const { id, state, character, seed } = e.data;
  try {
    const decision = chooseMove(state, AI_PROFILES[character], seededRng(seed ?? randomSeed()));
    self.postMessage({ id, ok: true, decision } satisfies AiResponse);
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err) } satisfies AiResponse);
  }
};
