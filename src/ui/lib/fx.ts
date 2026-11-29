/** Kesan visual (confetti). Dihormati tetapan "kurangkan kesan". */
import confetti from 'canvas-confetti';
import { settings } from '../../game/settings.svelte';

export function celebrate(big = false): void {
  if (settings.reducedEffects) return;
  const colors = ['#f2b544', '#e0457b', '#2fa37a', '#5fb3e8', '#fff4e0'];
  void confetti({
    particleCount: big ? 160 : 90,
    spread: big ? 100 : 70,
    origin: { y: 0.6 },
    colors,
    disableForReducedMotion: true,
  });
  if (big) {
    setTimeout(
      () => void confetti({ particleCount: 80, angle: 60, spread: 60, origin: { x: 0 }, colors }),
      250,
    );
    setTimeout(
      () => void confetti({ particleCount: 80, angle: 120, spread: 60, origin: { x: 1 }, colors }),
      400,
    );
  }
}
