/** Pangkalan data tempatan (IndexedDB melalui Dexie). Skema berversi — tambah versi, jangan ubah. */
import Dexie, { type Table } from 'dexie';

export interface KeyValue {
  key: string;
  value: unknown;
}

class CongkakDB extends Dexie {
  kv!: Table<KeyValue, string>;

  constructor() {
    super('congkak-legend');
    this.version(1).stores({ kv: 'key' });
  }
}

let db: CongkakDB | null = null;

/** Pulangkan DB atau null jika IndexedDB tiada (cth. mod peribadi lama, ujian Node). */
export function getDb(): CongkakDB | null {
  if (db) return db;
  if (typeof indexedDB === 'undefined') return null;
  db = new CongkakDB();
  return db;
}

export async function kvGet<T>(key: string): Promise<T | undefined> {
  try {
    return (await getDb()?.kv.get(key))?.value as T | undefined;
  } catch {
    return undefined;
  }
}

export async function kvSet(key: string, value: unknown): Promise<boolean> {
  try {
    const d = getDb();
    if (!d) return false;
    await d.kv.put({ key, value });
    return true;
  } catch {
    return false;
  }
}

export async function kvDelete(key: string): Promise<void> {
  try {
    await getDb()?.kv.delete(key);
  } catch {
    /* abaikan */
  }
}

/** Minta storan kekal supaya pelayar tidak memadam data pemain. */
export async function requestPersistence(): Promise<void> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist();
    }
  } catch {
    /* tidak disokong */
  }
}
