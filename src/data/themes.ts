/**
 * Koleksi tema papan. Setiap tema mentakrif papan, lubang, buah, latar & warna UI.
 * Syarat buka dinilai dalam progress.svelte.ts.
 */
export type ThemeUnlock =
  | { kind: 'free' }
  | { kind: 'level'; level: number }
  | { kind: 'wins'; wins: number }
  | { kind: 'beat'; character: string }
  | { kind: 'badge'; badge: string }
  | { kind: 'points'; points: number };

export interface Theme {
  id: string;
  name: string;
  desc: string;
  unlock: ThemeUnlock;
  /** Pemboleh ubah CSS (papan, lubang, latar, aksen). */
  vars: Record<string, string>;
  /** Palet buah. */
  seeds: string[];
  /** Hiasan papan (emoji kecil di hujung papan), pilihan. */
  ornament?: string;
}

const wood =
  'repeating-linear-gradient(92deg, rgb(255 255 255 / 0.035) 0 3px, transparent 3px 11px)';

export const THEMES: Theme[] = [
  {
    id: 'kayu',
    name: 'Traditional Kayu',
    desc: 'Papan kayu jati klasik seperti di rumah nenek.',
    unlock: { kind: 'free' },
    vars: {
      '--board-bg': `${wood}, linear-gradient(180deg, #b07a4c, #7a4a2a 45%, #4e2c16)`,
      '--well-bg': 'radial-gradient(circle at 50% 35%, #2d170a, #4a2814 60%, #6b3d1f)',
      '--rim': 'rgb(255 255 255 / 0.18)',
      '--page-a': '#2b2045',
      '--page-b': '#1e1530',
      '--accent': '#f2b544',
    },
    seeds: ['#f4ead4', '#e9d3a8', '#d9b98a', '#f7e3bd', '#cfa774'],
  },
  {
    id: 'kampung',
    name: 'Kampung Melayu',
    desc: 'Buluh, atap nipah dan petang yang damai.',
    unlock: { kind: 'level', level: 2 },
    vars: {
      '--board-bg':
        'repeating-linear-gradient(90deg, rgb(0 0 0 / 0.12) 0 2px, transparent 2px 28px), linear-gradient(180deg, #d9c27a, #a88b3d 50%, #6e5a22)',
      '--well-bg': 'radial-gradient(circle at 50% 35%, #2e2a12, #4a4219 60%, #6d6127)',
      '--rim': 'rgb(255 245 200 / 0.3)',
      '--page-a': '#3d4a2a',
      '--page-b': '#1d2614',
      '--accent': '#f4d35e',
    },
    seeds: ['#7b4b2a', '#8c5a32', '#5e3a1f', '#a06a3e'],
    ornament: '🌾',
  },
  {
    id: 'pastel',
    name: 'Pastel Dream',
    desc: 'Lembut, comel dan menenangkan.',
    unlock: { kind: 'wins', wins: 3 },
    vars: {
      '--board-bg': 'linear-gradient(160deg, #ffd6e8, #e3d4ff 50%, #c9f0ff)',
      '--well-bg': 'radial-gradient(circle at 50% 35%, #f3e6ff, #e2cdf7 60%, #cdb3ee)',
      '--rim': 'rgb(255 255 255 / 0.8)',
      '--page-a': '#4b3a66',
      '--page-b': '#2b2140',
      '--accent': '#ff9ec7',
    },
    seeds: ['#ff9ec7', '#9ed8ff', '#c7a6ff', '#ffe08a', '#a6f0c6'],
    ornament: '🎀',
  },
  {
    id: 'tropika',
    name: 'Tropical Paradise',
    desc: 'Pasir pantai, laut biru dan daun kelapa.',
    unlock: { kind: 'level', level: 4 },
    vars: {
      '--board-bg':
        'radial-gradient(circle at 15% 20%, rgb(255 255 255 / 0.25) 0 8%, transparent 9%), linear-gradient(180deg, #f6dfa4, #e2b866 55%, #b98a3c)',
      '--well-bg': 'radial-gradient(circle at 50% 35%, #0b5f6e, #11899b 60%, #34b3c2)',
      '--rim': 'rgb(255 255 255 / 0.6)',
      '--page-a': '#0f5f73',
      '--page-b': '#083240',
      '--accent': '#ffd166',
    },
    seeds: ['#fff6e5', '#ffd1dc', '#ffe9b0', '#f4a261'],
    ornament: '🌴',
  },
  {
    id: 'batik',
    name: 'Batik Heritage',
    desc: 'Motif batik warisan, penuh warna dan budaya.',
    unlock: { kind: 'beat', character: 'siti' },
    vars: {
      '--board-bg':
        'radial-gradient(circle at 25% 50%, rgb(242 181 68 / 0.35) 0 10px, transparent 11px) 0 0 / 46px 46px, radial-gradient(circle at 75% 50%, rgb(224 69 123 / 0.35) 0 7px, transparent 8px) 0 0 / 46px 46px, linear-gradient(180deg, #2a6f97, #1d4e6b 55%, #10324a)',
      '--well-bg': 'radial-gradient(circle at 50% 35%, #0b1d2b, #16324a 60%, #23506f)',
      '--rim': 'rgb(242 181 68 / 0.55)',
      '--page-a': '#24425e',
      '--page-b': '#11202f',
      '--accent': '#f2b544',
    },
    seeds: ['#f2b544', '#e0457b', '#f4ead4', '#2fa37a'],
    ornament: '🌺',
  },
  {
    id: 'neon',
    name: 'Modern Neon',
    desc: 'Malam bandar dengan cahaya neon.',
    unlock: { kind: 'level', level: 6 },
    vars: {
      '--board-bg': 'linear-gradient(180deg, #1a1033, #0d0820)',
      '--well-bg': 'radial-gradient(circle at 50% 35%, #05030c, #0f0a24 70%, #1b1240)',
      '--rim': '#22e4ff',
      '--page-a': '#1a0f3a',
      '--page-b': '#07040f',
      '--accent': '#ff4fd8',
    },
    seeds: ['#22e4ff', '#ff4fd8', '#b6ff4f', '#ffe14f'],
    ornament: '✨',
  },
  {
    id: 'kartun',
    name: 'Cute Cartoon',
    desc: 'Garis tebal dan warna ceria macam kartun.',
    unlock: { kind: 'badge', badge: 'games10' },
    vars: {
      '--board-bg': 'linear-gradient(180deg, #ffb347, #ff8c42)',
      '--well-bg': 'radial-gradient(circle at 50% 35%, #fff7e0, #ffe9b8 70%, #ffd98a)',
      '--rim': '#3a2208',
      '--page-a': '#4a90d9',
      '--page-b': '#2c5f9e',
      '--accent': '#ffd23f',
    },
    seeds: ['#ff5d5d', '#4ecdc4', '#ffe66d', '#7b6cf6', '#5dd55d'],
    ornament: '😺',
  },
  {
    id: 'gelap',
    name: 'Dark Premium',
    desc: 'Grafit hitam dan perak yang elegan.',
    unlock: { kind: 'beat', character: 'qayyum' },
    vars: {
      '--board-bg': `${wood}, linear-gradient(180deg, #3a3a40, #222226 50%, #111114)`,
      '--well-bg': 'radial-gradient(circle at 50% 35%, #050506, #121215 60%, #1e1e22)',
      '--rim': 'rgb(220 220 235 / 0.35)',
      '--page-a': '#232329',
      '--page-b': '#0b0b0d',
      '--accent': '#c9ccd6',
    },
    seeds: ['#e8e8ee', '#c9ccd6', '#9aa0ad', '#f5f5f7'],
  },
  {
    id: 'diraja',
    name: 'Royal Gold',
    desc: 'Papan emas diraja — hanya untuk penumbang Ratu Congkak.',
    unlock: { kind: 'beat', character: 'intan' },
    vars: {
      '--board-bg':
        'repeating-linear-gradient(45deg, rgb(255 255 255 / 0.08) 0 6px, transparent 6px 18px), linear-gradient(180deg, #ffe08a, #d4a017 50%, #8a6408)',
      '--well-bg': 'radial-gradient(circle at 50% 35%, #2b0a18, #4a1229 60%, #6e1c3c)',
      '--rim': '#fff2b3',
      '--page-a': '#4a1229',
      '--page-b': '#1e0610',
      '--accent': '#ffd700',
    },
    seeds: ['#fffdf0', '#ffd700', '#f9e79f', '#ffffff'],
    ornament: '👑',
  },
  {
    id: 'ramadan',
    name: 'Ramadan Special',
    desc: 'Bulan sabit, bintang dan pelita malam raya.',
    unlock: { kind: 'points', points: 300 },
    vars: {
      '--board-bg':
        'radial-gradient(circle at 20% 30%, rgb(255 215 0 / 0.5) 0 2px, transparent 3px) 0 0 / 34px 34px, linear-gradient(180deg, #146b4a, #0d4d35 55%, #06301f)',
      '--well-bg': 'radial-gradient(circle at 50% 35%, #021a10, #06301f 60%, #0d4d35)',
      '--rim': 'rgb(255 215 0 / 0.55)',
      '--page-a': '#0d3b2b',
      '--page-b': '#041a12',
      '--accent': '#ffd700',
    },
    seeds: ['#ffd700', '#fff4d6', '#f4c95d', '#e8e8e8'],
    ornament: '🌙',
  },
];

export const themeById = (id: string): Theme => THEMES.find((t) => t.id === id) ?? THEMES[0];

export function unlockText(
  u: ThemeUnlock,
  charName: (id: string) => string,
  badgeName: (id: string) => string,
): string {
  switch (u.kind) {
    case 'free':
      return 'Percuma';
    case 'level':
      return `Capai Level ${u.level}`;
    case 'wins':
      return `Menang ${u.wins} kali menentang AI`;
    case 'beat':
      return `Tewaskan ${charName(u.character)}`;
    case 'badge':
      return `Lencana "${badgeName(u.badge)}"`;
    case 'points':
      return `Kumpul ${u.points} mata ganjaran`;
  }
}
