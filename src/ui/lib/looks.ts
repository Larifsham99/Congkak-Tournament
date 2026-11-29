import { CHARACTER_LOOKS, type Look, playerLook } from '../../data/avatars';
import type { PlayerInfo } from '../../game/types';

/** Rupa avatar untuk pemain dalam perlawanan. */
export function lookOf(p: PlayerInfo): Look {
  if (p.kind === 'ai' && p.character) return CHARACTER_LOOKS[p.character];
  return playerLook(p.avatar ?? 'p1');
}
