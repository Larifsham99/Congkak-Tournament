/**
 * Audio disintesis dengan Web Audio — tiada fail, tiada lesen, berfungsi offline.
 * Satu AudioContext; muzik latar tunggal (tiada pertindihan); bunyi buah dihadkan kadar.
 */
export type Sfx =
  | 'click'
  | 'seed'
  | 'pickup'
  | 'capture'
  | 'extra'
  | 'dead'
  | 'win'
  | 'lose'
  | 'tick'
  | 'boss'
  | 'achievement'
  | 'pop'
  | 'whoosh';

export interface Volumes {
  master: number;
  music: number;
  sfx: number;
  muted: boolean;
}

let ctx: AudioContext | null = null;
let masterGain: GainNode;
let musicGain: GainNode;
let sfxGain: GainNode;
let vol: Volumes = { master: 0.8, music: 0.4, sfx: 0.8, muted: false };
let lastSeed = 0;
let musicOn = false;
let musicTimer: ReturnType<typeof setInterval> | undefined;
let nextNote = 0;
let step = 0;

function ensure(): AudioContext | null {
  if (ctx) return ctx;
  const AC =
    globalThis.AudioContext ??
    (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  masterGain = ctx.createGain();
  musicGain = ctx.createGain();
  sfxGain = ctx.createGain();
  musicGain.connect(masterGain);
  sfxGain.connect(masterGain);
  masterGain.connect(ctx.destination);
  applyVolumes();
  return ctx;
}

function applyVolumes() {
  if (!ctx) return;
  const t = ctx.currentTime;
  masterGain.gain.setTargetAtTime(vol.muted ? 0 : vol.master, t, 0.02);
  musicGain.gain.setTargetAtTime(vol.music * 0.35, t, 0.05);
  sfxGain.gain.setTargetAtTime(vol.sfx, t, 0.02);
}

export function setVolumes(v: Volumes): void {
  vol = { ...v };
  applyVolumes();
}

/** Panggil pada sentuhan pengguna pertama (dasar autoplay pelayar, terutama iOS). */
export function unlockAudio(): void {
  const c = ensure();
  if (c && c.state === 'suspended') void c.resume();
}

function tone(
  freq: number,
  at: number,
  dur: number,
  opts: { type?: OscillatorType; gain?: number; to?: number; dest?: AudioNode } = {},
) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = opts.type ?? 'sine';
  o.frequency.setValueAtTime(freq, at);
  if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(opts.gain ?? 0.3, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(opts.dest ?? sfxGain);
  o.start(at);
  o.stop(at + dur + 0.02);
}

function noise(at: number, dur: number, gain: number, freq: number) {
  if (!ctx) return;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = 3;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(sfxGain);
  src.start(at);
}

const NOTE = (semi: number) => 440 * 2 ** (semi / 12);

export function sfx(name: Sfx): void {
  const c = ensure();
  if (c?.state !== 'running' || vol.muted) return;
  const t = (c as AudioContext).currentTime + 0.005;
  switch (name) {
    case 'click':
      tone(880, t, 0.05, { type: 'triangle', gain: 0.15 });
      break;
    case 'pop':
      tone(520, t, 0.08, { gain: 0.15, to: 780 });
      break;
    case 'seed': {
      const now = performance.now();
      if (now - lastSeed < 30) return;
      lastSeed = now;
      const f = 700 + Math.random() * 350;
      tone(f, t, 0.06, { type: 'triangle', gain: 0.22, to: f * 0.7 });
      noise(t, 0.03, 0.25, 2400);
      break;
    }
    case 'pickup':
      noise(t, 0.09, 0.3, 1600);
      tone(320, t, 0.08, { type: 'triangle', gain: 0.12, to: 480 });
      break;
    case 'capture':
      [0, 4, 7, 12].forEach((s, i) => {
        tone(NOTE(s + 3), t + i * 0.06, 0.22, { type: 'square', gain: 0.08 });
      });
      noise(t, 0.2, 0.2, 900);
      break;
    case 'extra':
      tone(NOTE(7), t, 0.16, { type: 'sine', gain: 0.25 });
      tone(NOTE(12), t + 0.1, 0.25, { type: 'sine', gain: 0.25 });
      break;
    case 'dead':
      tone(260, t, 0.18, { type: 'triangle', gain: 0.15, to: 180 });
      break;
    case 'win':
      [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => {
        tone(NOTE(s + 3), t + i * 0.09, 0.35, { type: 'triangle', gain: 0.18 });
      });
      break;
    case 'lose':
      [7, 3, 0, -5].forEach((s, i) => {
        tone(NOTE(s), t + i * 0.16, 0.3, { type: 'sine', gain: 0.18 });
      });
      break;
    case 'tick':
      tone(1400, t, 0.025, { type: 'square', gain: 0.06 });
      break;
    case 'boss':
      tone(70, t, 1.2, { type: 'sine', gain: 0.6, to: 45 });
      tone(110, t + 0.02, 1.4, { type: 'triangle', gain: 0.15 });
      tone(167, t + 0.02, 1.6, { type: 'sine', gain: 0.12 });
      noise(t, 0.3, 0.4, 200);
      break;
    case 'achievement':
      [12, 16, 19, 24, 28].forEach((s, i) => {
        tone(NOTE(s), t + i * 0.05, 0.3, { gain: 0.12 });
      });
      break;
    case 'whoosh':
      noise(t, 0.25, 0.2, 1200);
      break;
  }
}

// ── Muzik latar: gelung pentatonik lembut (gaya gamelan ringan) ──
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
const PATTERN = [0, 2, 4, 2, 5, 4, 2, 1, 0, 3, 4, 6, 5, 4, 2, 3];
const BASS = [0, 0, 5, 5, 3, 3, 4, 4];

function scheduleMusic() {
  if (!ctx || !musicOn) return;
  const beat = 0.32;
  while (nextNote < ctx.currentTime + 0.6) {
    const semi = SCALE[PATTERN[step % PATTERN.length]];
    tone(NOTE(semi - 9), nextNote, 0.5, { type: 'sine', gain: 0.18, dest: musicGain });
    tone(NOTE(semi + 3), nextNote, 0.25, { type: 'triangle', gain: 0.03, dest: musicGain });
    if (step % 2 === 0) {
      const b = SCALE[BASS[(step / 2) % BASS.length]];
      tone(NOTE(b - 21), nextNote, 0.6, { type: 'sine', gain: 0.22, dest: musicGain });
    }
    nextNote += beat;
    step++;
  }
}

export function startMusic(): void {
  const c = ensure();
  if (!c || musicOn) return;
  musicOn = true;
  nextNote = c.currentTime + 0.1;
  musicTimer = setInterval(scheduleMusic, 150);
}

export function stopMusic(): void {
  musicOn = false;
  clearInterval(musicTimer);
}
