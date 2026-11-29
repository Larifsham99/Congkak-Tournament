/** Misi harian: 3 misi dipilih setiap hari secara deterministik daripada tarikh. */
export type MissionStat =
  | 'games'
  | 'aiWins'
  | 'captures'
  | 'extraTurns'
  | 'wheelGames'
  | 'hardWins';

export interface Mission {
  id: string;
  stat: MissionStat;
  target: number;
  text: string;
}

export const MISSIONS: Mission[] = [
  { id: 'play3', stat: 'games', target: 3, text: 'Main 3 permainan' },
  { id: 'win1', stat: 'aiWins', target: 1, text: 'Menang 1 kali menentang AI' },
  { id: 'win2', stat: 'aiWins', target: 2, text: 'Menang 2 kali menentang AI' },
  { id: 'cap3', stat: 'captures', target: 3, text: 'Buat 3 tembakan' },
  { id: 'extra5', stat: 'extraTurns', target: 5, text: 'Dapat 5 giliran tambahan' },
  { id: 'wheel1', stat: 'wheelGames', target: 1, text: 'Lawan karakter pilihan Roda Bertuah' },
  { id: 'hard1', stat: 'hardWins', target: 1, text: 'Tewaskan karakter tahap Mahir ke atas' },
];

export const MISSION_REWARD = { xp: 30, points: 20 };

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** 3 misi berbeza untuk tarikh tertentu. */
export function missionsFor(dateKey: string): Mission[] {
  let h = 2166136261;
  for (const ch of dateKey) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const pool = MISSIONS.slice();
  const out: Mission[] = [];
  while (out.length < 3) {
    h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0;
    const m = pool.splice(h % pool.length, 1)[0];
    if (!out.some((o) => o.stat === m.stat)) out.push(m);
  }
  return out;
}
