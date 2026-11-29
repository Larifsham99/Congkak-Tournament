/** Tetapan kecil (localStorage). Selamat jika storan disekat. */
import type { Speed } from './types';

const KEY = 'congkak-legend:settings';

interface Settings {
  speed: Speed;
}

function load(): Settings {
  const reduced =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const defaults: Settings = { speed: reduced ? 'instant' : 'normal' };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      speed: ['normal', 'fast', 'instant'].includes(parsed.speed as string)
        ? (parsed.speed as Speed)
        : defaults.speed,
    };
  } catch {
    return defaults;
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
