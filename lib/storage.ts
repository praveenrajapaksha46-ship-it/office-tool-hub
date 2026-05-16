"use client";

import { useEffect, useState } from "react";
import { safeJsonParse } from "@/lib/utils";

export function getLocalValue<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const item = window.localStorage.getItem(key);
  if (!item) return fallback;
  return safeJsonParse(item, fallback);
}

export function setLocalValue<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setValue(getLocalValue(key, initialValue));
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (ready) setLocalValue(key, value);
  }, [key, ready, value]);

  return [value, setValue, ready] as const;
}
