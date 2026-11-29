import type { CharacterId } from '../ai/personalities';

export interface Character {
  id: CharacterId;
  name: string;
  title: string;
  /** Label tahap kesukaran. */
  tier: string;
  /** 1–5 untuk paparan bintang. */
  stars: number;
  personality: string;
  /** Warna identiti (avatar sementara sebelum ilustrasi Fasa visual). */
  color: string;
  intro: string;
  boss?: boolean;
}

export const CHARACTERS: Character[] = [
  {
    id: 'nurul',
    name: 'Cik Nurul',
    title: 'Kawan Baik',
    tier: 'Pemula',
    stars: 1,
    personality: 'Mesra dan santai. Kadangkala tersilap langkah.',
    color: '#5FB3E8',
    intro: 'Jom main santai-santai! Saya pun baru belajar.',
  },
  {
    id: 'raudhah',
    name: 'Cik Raudhah',
    title: 'Si Bijak Kecil',
    tier: 'Mudah',
    stars: 2,
    personality: 'Faham strategi asas dan gemar giliran tambahan.',
    color: '#8BCB6A',
    intro: 'Saya suka buah masuk rumah. Hati-hati ya!',
  },
  {
    id: 'siti',
    name: 'Cik Siti',
    title: 'Pemain Seimbang',
    tier: 'Normal',
    stars: 3,
    personality: 'Seimbang dan pandai mengambil peluang.',
    color: '#F2B544',
    intro: 'Main elok-elok, siapa cekap dia dapat.',
  },
  {
    id: 'paan',
    name: 'Bro Paan',
    title: 'Raja Tembak',
    tier: 'Normal',
    stars: 3,
    personality: 'Agresif. Pantang nampak peluang menembak.',
    color: '#F07B3F',
    intro: 'Lubang kau kosong? Siap kena tembak!',
  },
  {
    id: 'qayyum',
    name: 'Bro Qayyum',
    title: 'Ahli Strategi',
    tier: 'Mahir',
    stars: 4,
    personality: 'Bijak mengurus buah dan membaca beberapa langkah.',
    color: '#4F6BD8',
    intro: 'Setiap biji buah ada rancangannya.',
  },
  {
    id: 'balqis',
    name: 'Cik Balqis',
    title: 'Benteng Kukuh',
    tier: 'Mahir',
    stars: 4,
    personality: 'Berhati-hati dan defensif. Jarang memberi peluang.',
    color: '#9B59B6',
    intro: 'Susah nak tembus pertahanan saya.',
  },
  {
    id: 'alia',
    name: 'Mek Alia',
    title: 'Misteri Pantai Timur',
    tier: 'Pakar',
    stars: 5,
    personality: 'Sukar dijangka. Gaya berubah ikut keadaan.',
    color: '#1FA79B',
    intro: 'Mung tak akan dapat teka langkah kawe.',
  },
  {
    id: 'intan',
    name: 'Mak Intan',
    title: 'Ratu Congkak',
    tier: 'BOSS',
    stars: 5,
    personality: 'Paling kuat. Merancang jauh ke hadapan.',
    color: '#E0457B',
    intro: 'Hehe... ramai dah cuba kalahkan Mak Intan. Belum tentu kamu mampu!',
    boss: true,
  },
];

export const characterById = (id: CharacterId): Character =>
  CHARACTERS.find((c) => c.id === id) as Character;
