import type { CharacterId } from '../ai/personalities';

export type Mode = 'ai' | '2p';
export type RulesId = 'traditional' | 'quick';

export interface PlayerInfo {
  name: string;
  kind: 'human' | 'ai';
  character?: CharacterId;
  /** Id avatar pemain manusia (lihat data/avatars.ts). */
  avatar?: string;
}

export interface MatchSetup {
  mode: Mode;
  rules: RulesId;
  /** Indeks 0 = bawah (pemain manusia dalam mod AI), 1 = atas. */
  players: [PlayerInfo, PlayerInfo];
  /** Mod dua pemain: putar paparan Pemain 2 untuk main berhadapan. */
  rotateTop?: boolean;
  /** Cara lawan dipilih (untuk misi & statistik undian). */
  via?: 'wheel' | 'random' | 'pick' | 'level';
}

export type Speed = 'normal' | 'fast' | 'instant';

export type HomeTarget =
  | 'play'
  | 'ai'
  | '2p'
  | 'wheel'
  | 'levels'
  | 'profile'
  | 'scoreboard'
  | 'themes'
  | 'achievements'
  | 'settings';
