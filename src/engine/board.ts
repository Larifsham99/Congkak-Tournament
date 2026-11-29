/**
 * Geometri papan. Indeks (N = holesPerSide):
 *   0..N-1      lubang Pemain 0
 *   N           rumah Pemain 0
 *   N+1..2N     lubang Pemain 1
 *   2N+1        rumah Pemain 1
 * Agihan bergerak ke indeks menaik (ikut jam), melangkau rumah lawan dan lubang hangus.
 * Lubang i bertentangan dengan lubang 2N - i.
 */
export type Player = 0 | 1;

export const other = (p: Player): Player => (p === 0 ? 1 : 0);
export const boardSize = (n: number): number => 2 * n + 2;
export const houseOf = (p: Player, n: number): number => (p === 0 ? n : 2 * n + 1);
export const firstHoleOf = (p: Player, n: number): number => (p === 0 ? 0 : n + 1);
export const opposite = (i: number, n: number): number => 2 * n - i;

export function isHouse(i: number, n: number): boolean {
  return i === n || i === 2 * n + 1;
}

/** Pemilik sesuatu kedudukan (lubang atau rumah). */
export function ownerOf(i: number, n: number): Player {
  return i <= n ? 0 : 1;
}

/** Indeks lubang (bukan rumah) milik pemain, mengikut arah agihan. */
export function holesOf(p: Player, n: number): number[] {
  const start = firstHoleOf(p, n);
  return Array.from({ length: n }, (_, k) => start + k);
}
