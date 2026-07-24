"use client";

import { createContext, useContext, useMemo } from "react";
import { useModalStore, type ModalDescriptor } from "@/src/stores";

const ModalContext = createContext<{
  modals: ModalDescriptor[];
  openModal(modal: ModalDescriptor): void;
  closeModal(id?: string): void;
  closeAll(): void;
} | null>(null);

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const { stack, open, close, closeAll } = useModalStore();
  const value = useMemo(
    () => ({ modals: stack, openModal: open, closeModal: close, closeAll }),
    [close, closeAll, open, stack],
  );
  return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>;
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) throw new Error("useModal must be used within ModalProvider");
  return context;
}
