/**
 * Personaliti AI. Kekuatan = kedalaman + masa fikir. Watak = pemberat penilaian & bias.
 * Semua karakter (termasuk Mak Intan) kadangkala membuat "silap munasabah" supaya seronok.
 */
import { BASE_WEIGHTS, type EvalWeights } from './evaluate';

export type CharacterId =
  | 'nurul'
  | 'raudhah'
  | 'siti'
  | 'paan'
  | 'qayyum'
  | 'balqis'
  | 'alia'
  | 'intan';

export interface AiProfile {
  maxDepth: number;
  /** Had masa fikir dalam permainan sebenar (ms). */
  timeMs: number;
  weights: EvalWeights;
  /** Kebarangkalian membuat silap pada setiap langkah. */
  mistakeRate: number;
  /** Kerugian maksimum (skor) yang dibenarkan untuk satu silap — elak langkah mengarut. */
  maxMistakeLoss: number;
  /** Pilih rawak antara langkah yang skornya dalam julat ini daripada yang terbaik (gaya tidak dijangka). */
  variety: number;
  /** Bonus skor akar untuk langkah yang menembak (gaya agresif). */
  captureBonus: number;
  /** Bonus skor akar untuk langkah yang memberi giliran tambahan. */
  extraTurnBonus: number;
  /** Apabila AI mendahului sebanyak ini (buah rumah), kadar silap bertambah (bermurah hati). */
  mercyLead: number;
  mercyMistakeRate: number;
}

const w = (o: Partial<EvalWeights>): EvalWeights => ({ ...BASE_WEIGHTS, ...o });

export const AI_PROFILES: Record<CharacterId, AiProfile> = {
  // Beginner — mesra, tamak mudah, kerap silap kecil.
  nurul: {
    maxDepth: 1,
    timeMs: 50,
    weights: w({ side: 0.1, extra: 0.3, attack: 0, defend: 0, mobility: 0 }),
    mistakeRate: 0.3,
    maxMistakeLoss: 12,
    variety: 1,
    captureBonus: 0,
    extraTurnBonus: 0,
    mercyLead: 10,
    mercyMistakeRate: 0.45,
  },
  // Easy — faham strategi asas, gemar giliran tambahan.
  raudhah: {
    maxDepth: 2,
    timeMs: 80,
    weights: w({ extra: 1 }),
    mistakeRate: 0.2,
    maxMistakeLoss: 10,
    variety: 0.5,
    captureBonus: 0,
    extraTurnBonus: 1,
    mercyLead: 12,
    mercyMistakeRate: 0.35,
  },
  // Normal — seimbang, pandai ambil peluang.
  siti: {
    maxDepth: 3,
    timeMs: 120,
    weights: w({}),
    mistakeRate: 0.14,
    maxMistakeLoss: 8,
    variety: 0.3,
    captureBonus: 0.5,
    extraTurnBonus: 0.5,
    mercyLead: 14,
    mercyMistakeRate: 0.25,
  },
  // Normal — agresif, suka tembak & risiko.
  paan: {
    maxDepth: 3,
    timeMs: 120,
    weights: w({ attack: 0.2, defend: 0.02 }),
    mistakeRate: 0.14,
    maxMistakeLoss: 8,
    variety: 0.3,
    captureBonus: 2.5,
    extraTurnBonus: 0.5,
    mercyLead: 14,
    mercyMistakeRate: 0.25,
  },
  // Advanced — strategik, urus buah di lubang.
  qayyum: {
    maxDepth: 5,
    timeMs: 200,
    weights: w({ side: 0.4, mobility: 0.15 }),
    mistakeRate: 0.09,
    maxMistakeLoss: 6,
    variety: 0.2,
    captureBonus: 0,
    extraTurnBonus: 0,
    mercyLead: 16,
    mercyMistakeRate: 0.18,
  },
  // Advanced — defensif, elak lubang terdedah.
  balqis: {
    maxDepth: 5,
    timeMs: 200,
    weights: w({ defend: 0.3, attack: 0.02 }),
    mistakeRate: 0.09,
    maxMistakeLoss: 6,
    variety: 0.2,
    captureBonus: 0,
    extraTurnBonus: 0,
    mercyLead: 16,
    mercyMistakeRate: 0.18,
  },
  // Expert — sukar dijangka, tukar gaya.
  alia: {
    maxDepth: 7,
    timeMs: 350,
    weights: w({ extra: 0.8, attack: 0.1 }),
    mistakeRate: 0.06,
    maxMistakeLoss: 4,
    variety: 1.5,
    captureBonus: 0,
    extraTurnBonus: 0,
    mercyLead: 18,
    mercyMistakeRate: 0.12,
  },
  // BOSS — Ratu Congkak. Paling dalam & konsisten, tetapi masih manusia.
  intan: {
    maxDepth: 9,
    timeMs: 600,
    weights: w({ side: 0.35, extra: 0.7, defend: 0.15, attack: 0.08 }),
    mistakeRate: 0.04,
    maxMistakeLoss: 3,
    variety: 0.1,
    captureBonus: 0,
    extraTurnBonus: 0,
    mercyLead: 20,
    mercyMistakeRate: 0.1,
  },
};
