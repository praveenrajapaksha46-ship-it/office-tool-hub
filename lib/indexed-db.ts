"use client";

import { useEffect, useState } from "react";
import { getLocalValue, setLocalValue } from "@/lib/storage";

const DB_NAME = "office-tool-hub";
const STORE_NAME = "keyval";
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open IndexedDB."));
  });
}

export async function readIndexedValue<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(key);
    request.onsuccess = () => resolve(request.result as T | undefined);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB read failed."));
    transaction.oncomplete = () => db.close();
  });
}

export async function writeIndexedValue<T>(key: string, value: T): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(value, key);
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error ?? new Error("IndexedDB write failed."));
    };
  });
}

export function useIndexedValue<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    readIndexedValue<T>(key)
      .then((stored) => {
        if (cancelled) return;
        if (stored === undefined) {
          const localFallback = getLocalValue<T>(key, initialValue);
          setValue(localFallback);
          return writeIndexedValue(key, localFallback);
        }
        setValue(stored);
        return undefined;
      })
      .catch(() => {
        if (!cancelled) setValue(getLocalValue<T>(key, initialValue));
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    setLocalValue(key, value);
    writeIndexedValue(key, value).catch(() => undefined);
  }, [key, ready, value]);

  return [value, setValue, ready] as const;
}
