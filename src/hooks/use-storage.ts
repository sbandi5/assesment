"use client";

import { useCallback, useState } from "react";

function useWebStorage<T>(
  storage: "localStorage" | "sessionStorage",
  key: string,
  initialValue: T,
) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const stored = window[storage].getItem(key);
      return stored !== null ? (JSON.parse(stored) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });
  const update = useCallback(
    (nextValue: T | ((current: T) => T)) => {
      setValue((current) => {
        const resolved =
          typeof nextValue === "function" ? (nextValue as (current: T) => T)(current) : nextValue;
        try {
          window[storage].setItem(key, JSON.stringify(resolved));
        } catch {
          // Ignore quota/privacy failures.
        }
        return resolved;
      });
    },
    [key, storage],
  );
  return [value, update] as const;
}

export const useLocalStorage = <T>(key: string, initialValue: T) =>
  useWebStorage("localStorage", key, initialValue);
export const useSessionStorage = <T>(key: string, initialValue: T) =>
  useWebStorage("sessionStorage", key, initialValue);
