/**
 * Rupa avatar (ilustrasi SVG parametrik). Digunakan oleh 8 karakter AI & avatar pemain.
 */
export type Expression = 'neutral' | 'happy' | 'surprised' | 'thinking' | 'sad' | 'win' | 'lose';

export type Headwear = 'hijab' | 'cap' | 'hair' | 'bandana' | 'crownHijab' | 'songkok';

export interface Look {
  skin: string;
  bg: string;
  outfit: string;
  headwear: Headwear;
  /** Warna tudung / rambut / topi. */
  hairColor: string;
  /** Warna corak/hiasan (kerongsang, jalur, motif). */
  accent: string;
  glasses?: boolean;
  blush?: boolean;
  /** Corak batik pada tudung. */
  pattern?: boolean;
  earrings?: boolean;
}

export const CHARACTER_LOOKS: Record<string, Look> = {
  nurul: {
    skin: '#f3c9a5',
    bg: '#bfe3fa',
    outfit: '#5fb3e8',
    headwear: 'hijab',
    hairColor: '#7cc4f0',
    accent: '#ffffff',
    blush: true,
  },
  raudhah: {
    skin: '#eab892',
    bg: '#d6f0c8',
    outfit: '#6db34f',
    headwear: 'hijab',
    hairColor: '#9bd67e',
    accent: '#f2b544',
    blush: true,
  },
  siti: {
    skin: '#e2ad83',
    bg: '#ffe9b8',
    outfit: '#d99a1f',
    headwear: 'hijab',
    hairColor: '#f2b544',
    accent: '#a65e00',
  },
  paan: {
    skin: '#c98b5e',
    bg: '#ffd2b8',
    outfit: '#f07b3f',
    headwear: 'bandana',
    hairColor: '#e0452b',
    accent: '#2b1a10',
  },
  qayyum: {
    skin: '#d9a47a',
    bg: '#cfd8ff',
    outfit: '#4f6bd8',
    headwear: 'songkok',
    hairColor: '#1b1b2a',
    accent: '#c9a44a',
    glasses: true,
  },
  balqis: {
    skin: '#f0c19c',
    bg: '#ead6f5',
    outfit: '#8e44ad',
    headwear: 'hijab',
    hairColor: '#9b59b6',
    accent: '#f6e27a',
  },
  alia: {
    skin: '#dba27a',
    bg: '#c4efe9',
    outfit: '#16867c',
    headwear: 'hijab',
    hairColor: '#1fa79b',
    accent: '#f2b544',
    pattern: true,
    earrings: true,
  },
  intan: {
    skin: '#e7b48e',
    bg: '#ffd0e0',
    outfit: '#b8325f',
    headwear: 'crownHijab',
    hairColor: '#e0457b',
    accent: '#f2b544',
    pattern: true,
    glasses: true,
    earrings: true,
  },
};

/** Avatar pilihan pemain. */
export const PLAYER_AVATARS: { id: string; label: string; look: Look }[] = [
  {
    id: 'p1',
    label: 'Adik Ceria',
    look: {
      skin: '#f3c9a5',
      bg: '#ffe0ec',
      outfit: '#e0457b',
      headwear: 'hijab',
      hairColor: '#ff8fb5',
      accent: '#fff',
      blush: true,
    },
  },
  {
    id: 'p2',
    label: 'Abang Sporty',
    look: {
      skin: '#d9a47a',
      bg: '#d7ecff',
      outfit: '#2d7dd2',
      headwear: 'cap',
      hairColor: '#2d7dd2',
      accent: '#fff',
    },
  },
  {
    id: 'p3',
    label: 'Kakak Ayu',
    look: {
      skin: '#e2ad83',
      bg: '#e8f7d8',
      outfit: '#2fa37a',
      headwear: 'hijab',
      hairColor: '#2fa37a',
      accent: '#f2b544',
      pattern: true,
    },
  },
  {
    id: 'p4',
    label: 'Pak Cik Santai',
    look: {
      skin: '#c98b5e',
      bg: '#f6e3c4',
      outfit: '#7a4a2a',
      headwear: 'songkok',
      hairColor: '#1b1b2a',
      accent: '#c9a44a',
    },
  },
  {
    id: 'p5',
    label: 'Budak Kampung',
    look: {
      skin: '#b97d52',
      bg: '#fff3c4',
      outfit: '#f2b544',
      headwear: 'hair',
      hairColor: '#2b1a10',
      accent: '#fff',
    },
  },
  {
    id: 'p6',
    label: 'Cik Gaya',
    look: {
      skin: '#f0c19c',
      bg: '#efe0ff',
      outfit: '#6c4ab6',
      headwear: 'hijab',
      hairColor: '#b892ff',
      accent: '#fff',
      earrings: true,
    },
  },
  {
    id: 'p7',
    label: 'Juara Muda',
    look: {
      skin: '#e7b48e',
      bg: '#ffe0cc',
      outfit: '#f07b3f',
      headwear: 'bandana',
      hairColor: '#2fa37a',
      accent: '#fff',
    },
  },
  {
    id: 'p8',
    label: 'Si Bijak',
    look: {
      skin: '#dba27a',
      bg: '#d8f3f0',
      outfit: '#1fa79b',
      headwear: 'hair',
      hairColor: '#3a2a1a',
      accent: '#fff',
      glasses: true,
    },
  },
];

export const playerLook = (id: string): Look =>
  (PLAYER_AVATARS.find((a) => a.id === id) ?? PLAYER_AVATARS[0]).look;
