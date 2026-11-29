/** Kedai profil reaktif + storan (Dexie). Logik ada dalam progression.ts. */
import type { CharacterId } from '../ai/personalities';
import { kvGet, kvSet } from '../services/db';
import {
  applyMatch,
  defaultProfile,
  grantBadge,
  type MatchInput,
  migrateProfile,
  type Profile,
  type Rewards,
} from './progression';

const KEY = 'profile';

/** Item pop-up ganjaran (dipaparkan di luar permainan). */
export type RewardPopup =
  | { kind: 'badge'; id: string }
  | { kind: 'theme'; id: string }
  | { kind: 'level'; level: number }
  | { kind: 'char'; id: CharacterId };

export const progress = $state({
  profile: defaultProfile() as Profile,
  loaded: false,
  saved: false,
  lastRewards: null as Rewards | null,
  queue: [] as RewardPopup[],
});

let timer: ReturnType<typeof setTimeout> | undefined;

export function persist(): void {
  progress.saved = false;
  clearTimeout(timer);
  timer = setTimeout(async () => {
    progress.saved = await kvSet(KEY, $state.snapshot(progress.profile));
  }, 250);
}

export async function loadProgress(): Promise<void> {
  progress.profile = migrateProfile(await kvGet(KEY));
  progress.loaded = true;
  progress.saved = true;
}

function enqueue(
  r: Pick<Rewards, 'newBadges' | 'newThemes' | 'newChars' | 'levelBefore' | 'levelAfter'>,
) {
  if (r.levelAfter > r.levelBefore) progress.queue.push({ kind: 'level', level: r.levelAfter });
  for (const id of r.newChars) progress.queue.push({ kind: 'char', id });
  for (const id of r.newThemes) progress.queue.push({ kind: 'theme', id });
  for (const id of r.newBadges) progress.queue.push({ kind: 'badge', id });
}

/** Rekod permainan tamat. Dipanggil sekali bagi setiap permainan. */
export function recordMatch(m: MatchInput): Rewards {
  const r = applyMatch(progress.profile, m);
  progress.lastRewards = r;
  enqueue(r);
  persist();
  return r;
}

export function award(badge: string): void {
  const fresh = grantBadge(progress.profile, badge);
  if (fresh.length) {
    enqueue({ newBadges: fresh, newThemes: [], newChars: [], levelBefore: 0, levelAfter: 0 });
    persist();
  }
}

export function recordDraw(character: CharacterId, method: 'random' | 'wheel'): void {
  progress.profile.draws.unshift({ character, method, date: Date.now() });
  if (progress.profile.draws.length > 100) progress.profile.draws.length = 100;
  if (method === 'wheel') award('wheel');
  persist();
}

export function markHint(id: string): boolean {
  if (progress.profile.hintsSeen.includes(id)) return false;
  progress.profile.hintsSeen.push(id);
  persist();
  return true;
}

/** Padam statistik & kemajuan (nama, avatar & tetapan tema kekal). */
export function resetProgress(): void {
  const { name, avatar, welcomed, tutorialDone } = progress.profile;
  progress.profile = { ...defaultProfile(), name, avatar, welcomed, tutorialDone };
  progress.queue = [];
  persist();
}
