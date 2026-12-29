export interface DraftRecord<T> {
  readonly values: T;
  readonly updatedAt: number;
  readonly version: number;
}

export interface FileDraftMetadata {
  readonly name: string;
  readonly size: number;
  readonly type: string;
}

const DB_NAME = "takmir-digital-drafts";
const DB_VERSION = 1;
const STORE_NAME = "drafts";
const SENSITIVE_KEY_PATTERN = /password|passwd|secret|token|otp|pin/i;

export function buildDraftKey(
  userId: string,
  mosqueId: string | null | undefined,
  formKey: string,
): string {
  const safeUser = userId.trim() || "anonymous";
  const safeMosque = mosqueId?.trim() || "none";
  return `draft:${safeUser}:${safeMosque}:${formKey}`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isBinaryLike(value: unknown): value is Blob {
  if (typeof Blob !== "undefined" && value instanceof Blob) return true;
  if (typeof File !== "undefined" && value instanceof File) return true;
  return false;
}

function sanitizeUnknown(value: unknown): unknown {
  if (value === null || value === undefined) return value;

  if (isBinaryLike(value)) {
    const fileLike = value as Blob & { readonly name?: string };
    const meta: FileDraftMetadata = {
      name: typeof fileLike.name === "string" ? fileLike.name : "blob",
      size: fileLike.size,
      type: fileLike.type,
    };
    return meta;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeUnknown(item));
  }

  if (isPlainObject(value)) {
    const cleaned: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        continue;
      }
      if (typeof entry === "function" || typeof entry === "symbol") {
        continue;
      }
      cleaned[key] = sanitizeUnknown(entry);
    }
    return cleaned;
  }

  if (typeof value === "function" || typeof value === "symbol") {
    return undefined;
  }

  return value;
}

export function sanitizeDraftValue<T>(value: T): T {
  return sanitizeUnknown(value) as T;
}

function openDraftDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getDraft<T>(key: string): Promise<DraftRecord<T> | null> {
  const db = await openDraftDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);

      req.onsuccess = () => {
        const result = req.result as DraftRecord<T> | undefined;
        if (
          result &&
          typeof result === "object" &&
          "values" in result &&
          typeof result.updatedAt === "number" &&
          typeof result.version === "number"
        ) {
          resolve(result);
          return;
        }
        resolve(null);
      };

      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function setDraft<T>(
  key: string,
  values: T,
  version = 1,
): Promise<DraftRecord<T> | null> {
  const record: DraftRecord<T> = {
    values: sanitizeDraftValue(values),
    updatedAt: Date.now(),
    version,
  };

  const db = await openDraftDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record, key);

      req.onsuccess = () => resolve(record);
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function deleteDraft(key: string): Promise<void> {
  const db = await openDraftDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(key);

      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function clearDraftsByPrefix(prefix: string): Promise<void> {
  const db = await openDraftDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const keysReq = store.getAllKeys();

      keysReq.onsuccess = () => {
        const keys = keysReq.result;
        for (const rawKey of keys) {
          if (typeof rawKey === "string" && rawKey.startsWith(prefix)) {
            store.delete(rawKey);
          }
        }
      };

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
