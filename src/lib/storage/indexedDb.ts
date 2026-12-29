import type { SavePayloadV1 } from "@/types/game";

const DB_NAME = "re-legend-zero-db";
const DB_VERSION = 1;
const STORE_NAME = "saves";
export const AUTOSAVE_KEY = "sejong-autosave";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB is unavailable in this environment."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to open IndexedDB."));
  });
}

export async function saveToIndexedDb(
  payload: SavePayloadV1,
  slotKey: string = AUTOSAVE_KEY
): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(payload, slotKey);
      req.onsuccess = () => resolve();
      req.onerror = () =>
        reject(req.error ?? new Error("IndexedDB write failed."));
      tx.oncomplete = () => db.close();
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error("IndexedDB transaction failed."));
      };
    });
  } catch {
    // Graceful fallback to localStorage if IndexedDB is blocked
    try {
      window.localStorage.setItem(
        `${DB_NAME}:${slotKey}`,
        JSON.stringify(payload)
      );
    } catch {
      // Ignore storage quota errors
    }
  }
}

export async function loadFromIndexedDb(
  slotKey: string = AUTOSAVE_KEY
): Promise<SavePayloadV1 | null> {
  try {
    const db = await openDatabase();
    const result = await new Promise<SavePayloadV1 | null>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(slotKey);
        req.onsuccess = () =>
          resolve((req.result as SavePayloadV1 | undefined) ?? null);
        req.onerror = () =>
          reject(req.error ?? new Error("IndexedDB read failed."));
        tx.oncomplete = () => db.close();
      }
    );
    if (result) return result;
  } catch {
    // Fall through to localStorage fallback
  }

  try {
    const raw = window.localStorage.getItem(`${DB_NAME}:${slotKey}`);
    if (!raw) return null;
    return JSON.parse(raw) as SavePayloadV1;
  } catch {
    return null;
  }
}

export async function clearIndexedDb(
  slotKey: string = AUTOSAVE_KEY
): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(slotKey);
      req.onsuccess = () => resolve();
      req.onerror = () =>
        reject(req.error ?? new Error("IndexedDB delete failed."));
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Ignore
  }

  try {
    window.localStorage.removeItem(`${DB_NAME}:${slotKey}`);
  } catch {
    // Ignore
  }
}
