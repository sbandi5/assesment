"use client";

import { createContext, useContext, useMemo } from "react";
import { useKeyboardShortcut } from "@/src/hooks";
import { useSearchStore } from "@/src/stores";

const CommandPaletteContext = createContext<{
  open: boolean;
  setOpen(open: boolean): void;
} | null>(null);

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const open = useSearchStore((state) => state.open);
  const setOpen = useSearchStore((state) => state.setOpen);
  useKeyboardShortcut(["meta", "k"], (event) => {
    event.preventDefault();
    setOpen(!open);
  });
  useKeyboardShortcut(["control", "k"], (event) => {
    event.preventDefault();
    setOpen(!open);
  });
  const value = useMemo(() => ({ open, setOpen }), [open, setOpen]);
  return <CommandPaletteContext.Provider value={value}>{children}</CommandPaletteContext.Provider>;
}

export function useCommandPalette() {
  const context = useContext(CommandPaletteContext);
  if (!context) throw new Error("useCommandPalette must be used within CommandPaletteProvider");
  return context;
}
