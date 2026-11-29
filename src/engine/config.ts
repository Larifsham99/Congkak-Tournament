/**
 * Tetapan peraturan congkak. Lalai = peraturan tradisional (lihat docs/RULES.md).
 * Semua mod (manusia, AI, dua pemain, simulasi) menggunakan objek yang sama.
 */
export interface RulesConfig {
  /** Bilangan lubang kecil setiap pemain. */
  holesPerSide: number;
  /** Bilangan buah dalam setiap lubang pada permulaan pusingan. */
  seedsPerHole: number;
  /** Main bersambung: buah terakhir di lubang berisi → angkat semua & teruskan. */
  relaySowing: boolean;
  /** Tembak hanya dibenarkan selepas buah melepasi rumah sendiri dalam langkah itu. */
  captureRequiresLap: boolean;
  /** Pelbagai pusingan dengan lubang hangus (tradisional) atau satu pusingan sahaja. */
  multiRound: boolean;
  /** Had keselamatan bilangan pusingan (mod pelbagai pusingan). */
  maxRounds: number;
  /** Pusingan 1 dimulakan serentak oleh kedua-dua pemain (tradisional). */
  simultaneousStart: boolean;
  /** Pemain yang memulakan pusingan pertama (jika tidak serentak) / pemecah seri. */
  firstPlayer: 0 | 1;
}

export const TRADITIONAL_RULES: Readonly<RulesConfig> = Object.freeze({
  holesPerSide: 7,
  seedsPerHole: 7,
  relaySowing: true,
  captureRequiresLap: true,
  multiRound: true,
  maxRounds: 30,
  simultaneousStart: true,
  firstPlayer: 0,
});

/** Mod Pantas: satu pusingan, peraturan lain kekal tradisional. */
export const QUICK_RULES: Readonly<RulesConfig> = Object.freeze({
  ...TRADITIONAL_RULES,
  multiRound: false,
});

export function validateConfig(c: RulesConfig): void {
  if (!Number.isInteger(c.holesPerSide) || c.holesPerSide < 3 || c.holesPerSide > 12)
    throw new RangeError('holesPerSide mesti integer 3–12');
  if (!Number.isInteger(c.seedsPerHole) || c.seedsPerHole < 1 || c.seedsPerHole > 20)
    throw new RangeError('seedsPerHole mesti integer 1–20');
  if (!Number.isInteger(c.maxRounds) || c.maxRounds < 1)
    throw new RangeError('maxRounds mesti integer ≥ 1');
}
