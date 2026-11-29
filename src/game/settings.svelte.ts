/** Tetapan kecil (localStorage). Selamat jika storan disekat. */
import type { Speed } from './types';

const KEY = 'congkak-legend:settings';

export interface Settings {
  speed: Speed;
  master: number;
  music: number;
  sfx: number;
  muted: boolean;
  /** Kurangkan kesan visual (confetti, gegaran, partikel). */
  reducedEffects: boolean;
}

function defaults(): Settings {
  const reduced =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    speed: reduced ? 'instant' : 'normal',
    master: 0.8,
    music: 0.4,
    sfx: 0.8,
    muted: false,
    reducedEffects: reduced,
  };
}

const clamp01 = (v: unknown, d: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : d;

function load(): Settings {
  const d = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return d;
    const p = JSON.parse(raw) as Partial<Settings>;
    return {
      speed: ['normal', 'fast', 'instant'].includes(p.speed as string)
        ? (p.speed as Speed)
        : d.speed,
      master: clamp01(p.master, d.master),
      music: clamp01(p.music, d.music),
      sfx: clamp01(p.sfx, d.sfx),
      muted: typeof p.muted === 'boolean' ? p.muted : d.muted,
      reducedEffects: typeof p.reducedEffects === 'boolean' ? p.reducedEffects : d.reducedEffects,
    };
  } catch {
    return d;
  }
}

export const settings: Settings = $state(load());

export function saveSettings(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* storan disekat */
  }
}
