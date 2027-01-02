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

    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error("IndexedDB open timed out."));
      }
    }, 1200);

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onblocked = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        reject(new Error("IndexedDB open blocked."));
      }
    };

    request.onsuccess = () => {
      if (settled) {
        request.result.close();
        return;
      }
      settled = true;
      window.clearTimeout(timer);
      resolve(request.result);
    };

    request.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      reject(request.error ?? new Error("Failed to open IndexedDB."));
    };
  });
}

export async function saveToIndexedDb(
  payload: SavePayloadV1,
  slotKey: string = AUTOSAVE_KEY
): Promise<void> {
  // Always mirror lightweight JSON to localStorage as instant resilient fallback
  try {
    window.localStorage.setItem(
      `${DB_NAME}:${slotKey}`,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage quota errors
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(payload, slotKey);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error("IndexedDB transaction failed."));
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error ?? new Error("IndexedDB transaction aborted."));
      };
    });
  } catch {
    // Already safely mirrored to localStorage above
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
        let value: SavePayloadV1 | null = null;
        req.onsuccess = () => {
          value = (req.result as SavePayloadV1 | undefined) ?? null;
        };
        tx.oncomplete = () => {
          db.close();
          resolve(value);
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error ?? new Error("IndexedDB read failed."));
        };
        tx.onabort = () => {
          db.close();
          reject(tx.error ?? new Error("IndexedDB read aborted."));
        };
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
    window.localStorage.removeItem(`${DB_NAME}:${slotKey}`);
  } catch {
    // Ignore
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.delete(slotKey);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error("IndexedDB delete failed."));
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error ?? new Error("IndexedDB delete aborted."));
      };
    });
  } catch {
    // Ignore
  }
}
