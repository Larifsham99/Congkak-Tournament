/** Pencapaian / lencana. Semakan dibuat dalam progress.svelte.ts. */
export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_game', title: 'Langkah Pertama', desc: 'Main permainan pertama', icon: '🎯' },
  { id: 'first_win', title: 'Kemenangan Pertama', desc: 'Menang menentang AI', icon: '🥇' },
  { id: 'streak3', title: 'Panas Tangan', desc: 'Menang 3 kali berturut-turut', icon: '🔥' },
  { id: 'streak5', title: 'Tak Terkalah', desc: 'Menang 5 kali berturut-turut', icon: '⚡' },
  { id: 'games10', title: 'Kaki Congkak', desc: 'Main 10 permainan', icon: '🎲' },
  { id: 'games50', title: 'Pemain Setia', desc: 'Main 50 permainan', icon: '💎' },
  {
    id: 'big_capture',
    title: 'Penembak Tepat',
    desc: 'Tembak 15 buah atau lebih sekali gus',
    icon: '🎯',
  },
  {
    id: 'extra5',
    title: 'Rumah Penuh',
    desc: '5 giliran tambahan dalam satu permainan',
    icon: '🏠',
  },
  { id: 'three_stars', title: 'Tiga Bintang', desc: 'Menang dengan 3 bintang', icon: '⭐' },
  { id: 'two_player', title: 'Kawan Sepermainan', desc: 'Main mod Dua Pemain', icon: '🤝' },
  { id: 'wheel', title: 'Pemutar Nasib', desc: 'Putar Roda Bertuah', icon: '🎡' },
  { id: 'tutorial', title: 'Murid Rajin', desc: 'Tamatkan tutorial', icon: '📘' },
  { id: 'beat_alia', title: 'Penakluk Pantai Timur', desc: 'Tewaskan Mek Alia', icon: '🌊' },
  { id: 'beat_intan', title: 'Penumbang Ratu', desc: 'Tewaskan Mak Intan', icon: '👑' },
  { id: 'all_chars', title: 'Legenda Congkak', desc: 'Tewaskan kesemua 8 karakter', icon: '🏆' },
  { id: 'themes3', title: 'Pengumpul Tema', desc: 'Buka 3 tema papan', icon: '🎨' },
];

export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);
