/** Simpan & sambung permainan. Data disahkan sebelum digunakan supaya save rosak tidak merosakkan app. */
import { CHARACTERS } from '../data/characters';
import { boardSize } from '../engine/board';
import { countAll, type GameState, totalSeeds } from '../engine/rules';
import { kvDelete, kvGet, kvSet } from '../services/db';
import type { MatchSetup } from './types';

export const SAVE_VERSION = 1;
const KEY = 'save:current';

export interface SaveRecord {
  version: number;
  setup: MatchSetup;
  state: GameState;
  savedAt: number;
}

/** Sahkan rekod; pulangkan null jika tidak sah atau versi tidak dikenali. */
export function parseSave(raw: unknown): SaveRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<SaveRecord>;
  if (r.version !== SAVE_VERSION || !r.setup || !r.state) return null;
  const s = r.state;
  const n = s.config?.holesPerSide;
  if (!Number.isInteger(n) || !Array.isArray(s.board) || s.board.length !== boardSize(n))
    return null;
  if (!Array.isArray(s.burnt) || s.burnt.length !== s.board.length) return null;
  if (!s.board.every((v) => Number.isInteger(v) && v >= 0)) return null;
  if (countAll(s) !== totalSeeds(s.config)) return null;
  if (!['simultaneous', 'playing', 'roundOver', 'gameOver'].includes(s.phase)) return null;
  if (s.phase === 'simultaneous' && !s.simul) return null;
  const ids = CHARACTERS.map((c) => c.id) as string[];
  for (const p of r.setup.players ?? []) {
    if (p.kind === 'ai' && !ids.includes(p.character ?? '')) return null;
  }
  if (r.setup.players?.length !== 2) return null;
  return r as SaveRecord;
}

export async function saveGame(setup: MatchSetup, state: GameState): Promise<boolean> {
  const rec: SaveRecord = {
    version: SAVE_VERSION,
    setup: plainCopy(setup),
    state: plainCopy(state),
    savedAt: Date.now(),
  };
  return kvSet(KEY, rec);
}

/** Salinan biasa (bukan proxy reaktif Svelte) untuk IndexedDB. */
function plainCopy<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

export async function loadGame(): Promise<SaveRecord | null> {
  return parseSave(await kvGet(KEY));
}

export async function clearSave(): Promise<void> {
  await kvDelete(KEY);
}
