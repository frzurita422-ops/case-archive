import type { CueDeckCustomMeme, CueDeckPersistedSession } from '@/types/cuedeck';

const DB_NAME = 'CueDeckStudioDB';
const DB_VERSION = 1;
export const CUEDECK_STORAGE_KEY = 'cuedeck_studio_session_v3';

type CueDeckStoreName = 'slideImages' | 'customMemes';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('slideImages')) {
        db.createObjectStore('slideImages');
      }
      if (!db.objectStoreNames.contains('customMemes')) {
        db.createObjectStore('customMemes', { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export async function dbPut(
  store: CueDeckStoreName,
  key: string | null,
  val: string | CueDeckCustomMeme
): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    if (key !== null) tx.objectStore(store).put(val, key);
    else tx.objectStore(store).put(val);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function dbDelete(store: CueDeckStoreName, key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function dbGetAllMap(store: 'slideImages'): Promise<Record<string, string>> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const result: Record<string, string> = {};
    const curReq = tx.objectStore(store).openCursor();
    curReq.onsuccess = (e) => {
      const cur = (e.target as IDBRequest<IDBCursorWithValue | null>).result;
      if (cur) {
        result[String(cur.key)] = String(cur.value);
        cur.continue();
      } else {
        resolve(result);
      }
    };
    curReq.onerror = () => reject(curReq.error);
  });
}

export async function dbGetAllList(store: 'customMemes'): Promise<CueDeckCustomMeme[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve((req.result as CueDeckCustomMeme[]) || []);
    req.onerror = () => reject(req.error);
  });
}

export async function dbClear(store: CueDeckStoreName): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function saveCueDeckSession(payload: CueDeckPersistedSession): void {
  try {
    localStorage.setItem(CUEDECK_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function loadCueDeckSession(): CueDeckPersistedSession | null {
  try {
    const raw = localStorage.getItem(CUEDECK_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CueDeckPersistedSession;
  } catch {
    return null;
  }
}

export function clearCueDeckSessionStorage(): void {
  try {
    localStorage.removeItem(CUEDECK_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
