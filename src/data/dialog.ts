import type { CharacterId } from '../ai/personalities';

/** Situasi dialog karakter semasa bermain. */
export type DialogSituation =
  | 'intro'
  | 'playerGood'
  | 'aiCapture'
  | 'aiExtra'
  | 'aiMistake'
  | 'aiWin'
  | 'aiLose'
  | 'thinking';

type Lines = Record<DialogSituation, string[]>;

export const DIALOG: Record<CharacterId, Lines> = {
  nurul: {
    intro: ['Jom main santai-santai! Saya pun baru belajar.', 'Hai! Kita main elok-elok ya.'],
    playerGood: ['Wah, hebatnya!', 'Pandai awak main!'],
    aiCapture: ['Eh, dapat! Hehe.', 'Saya tembak, maaf ya!'],
    aiExtra: ['Masuk rumah! Main lagi!'],
    aiMistake: ['Alamak, salah pilih…', 'Opps, terlepas peluang.'],
    aiWin: ['Yeay! Tapi awak pun hebat tadi.'],
    aiLose: ['Tahniah! Awak memang bagus!'],
    thinking: ['Hmm… lubang mana ya?'],
  },
  raudhah: {
    intro: ['Saya suka buah masuk rumah. Hati-hati ya!'],
    playerGood: ['Boleh tahan!', 'Eh, bijak juga awak.'],
    aiCapture: ['Tembakan tepat!'],
    aiExtra: ['Masuk rumah lagi! Kegemaran saya.', 'Giliran tambahan, yes!'],
    aiMistake: ['Aduh, tersilap kira.'],
    aiWin: ['Strategi giliran tambahan tak pernah gagal!'],
    aiLose: ['Wah, awak menang. Saya kena belajar lagi!'],
    thinking: ['Kira dulu… satu, dua, tiga…'],
  },
  siti: {
    intro: ['Main elok-elok, siapa cekap dia dapat.'],
    playerGood: ['Langkah yang baik.', 'Bagus, awak nampak peluang tu.'],
    aiCapture: ['Peluang jangan dilepaskan!'],
    aiExtra: ['Rumah sendiri, giliran sendiri.'],
    aiMistake: ['Hmm, kurang tepat langkah saya.'],
    aiWin: ['Permainan yang seimbang. Terima kasih!'],
    aiLose: ['Tahniah, awak bermain dengan cekap.'],
    thinking: ['Biar saya timbang dulu…'],
  },
  paan: {
    intro: ['Lubang kau kosong? Siap kena tembak!'],
    playerGood: ['Eh, ganas juga kau!', 'Fuh, padu!'],
    aiCapture: ['BOOM! Kena tembak!', 'Haa, rasakan!'],
    aiExtra: ['Lagi! Lagi!'],
    aiMistake: ['Alamak, gelojoh sangat aku.'],
    aiWin: ['Raja Tembak tetap juara!'],
    aiLose: ['Ok ok, kau menang kali ni. Rematch!'],
    thinking: ['Mana lubang nak tembak ni…'],
  },
  qayyum: {
    intro: ['Setiap biji buah ada rancangannya.'],
    playerGood: ['Menarik. Saya tak jangka langkah itu.'],
    aiCapture: ['Seperti yang dirancang.'],
    aiExtra: ['Langkah dikira dengan teliti.'],
    aiMistake: ['Kesilapan kecil dalam pengiraan.'],
    aiWin: ['Strategi mengatasi nasib.'],
    aiLose: ['Analisis saya kurang tepat. Tahniah.'],
    thinking: ['Mengira beberapa langkah ke hadapan…'],
  },
  balqis: {
    intro: ['Susah nak tembus pertahanan saya.'],
    playerGood: ['Hmm, awak jumpa celah.', 'Bijak.'],
    aiCapture: ['Pertahanan terbaik ialah serangan yang tepat.'],
    aiExtra: ['Selamat dan terkawal.'],
    aiMistake: ['Saya terlalu berhati-hati.'],
    aiWin: ['Benteng kukuh tidak runtuh.'],
    aiLose: ['Awak berjaya menembusi benteng saya!'],
    thinking: ['Lubang mana yang paling selamat…'],
  },
  alia: {
    intro: ['Mung tak akan dapat teka langkah kawe.'],
    playerGood: ['Hok aloh, pandai mung!'],
    aiCapture: ['Haa, tak sangka kan?'],
    aiExtra: ['Kawe main lagi, ya.'],
    aiMistake: ['Eh, silap pula kawe.'],
    aiWin: ['Misteri Pantai Timur menang lagi!'],
    aiLose: ['Mung memang hebat. Kawe tabik!'],
    thinking: ['Biar kawe fikir…'],
  },
  intan: {
    intro: ['Hehe... ramai dah cuba kalahkan Mak Intan. Belum tentu kamu mampu!'],
    playerGood: ['Eh, pandai juga kamu bermain!', 'Hmm, boleh tahan cucu ni.'],
    aiCapture: ['Hehe, Mak Intan tak bagi peluang!', 'Itulah congkak, nak!'],
    aiExtra: ['Mak Intan main lagi, ya.'],
    aiMistake: ['Aih, tua dah Mak Intan ni, tersilap pula.'],
    aiWin: ['Belajar lagi ya. Mak Intan belum habis mengajar!'],
    aiLose: ['Alamak! Mak Intan tewas kali ini. Tahniah!'],
    thinking: ['Hmm… Mak Intan fikir dulu.'],
  },
};

export function line(id: CharacterId, s: DialogSituation, rnd = Math.random()): string {
  const arr = DIALOG[id][s];
  return arr[Math.floor(rnd * arr.length)];
}
