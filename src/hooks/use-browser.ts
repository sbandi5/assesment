"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useWindowSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const update = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return size;
}

export function useClipboard(resetAfterMs = 2_000) {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(
    async (value: string) => {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), resetAfterMs);
    },
    [resetAfterMs],
  );
  return { copied, copy };
}

export function usePrevious<T>(value: T) {
  const ref = useRef<T | undefined>(undefined);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  // Reading the last committed value during render is the purpose of this hook.
  // eslint-disable-next-line react-hooks/refs
  return ref.current;
}

export function useKeyboardShortcut(
  keys: string[],
  handler: (event: KeyboardEvent) => void,
  enabled = true,
) {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);
  useEffect(() => {
    if (!enabled) return;
    const normalized = keys.map((key) => key.toLowerCase());
    const listener = (event: KeyboardEvent) => {
      const pressed = [
        event.metaKey ? "meta" : "",
        event.ctrlKey ? "control" : "",
        event.altKey ? "alt" : "",
        event.shiftKey ? "shift" : "",
        event.key.toLowerCase(),
      ].filter(Boolean);
      if (normalized.every((key) => pressed.includes(key))) handlerRef.current(event);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [enabled, keys]);
}
