"use client";

import { createContext, useContext } from "react";
import { useNotificationStore } from "@/src/stores";
import type { AppNotification } from "@/src/types";

interface NotificationContextValue {
  notifications: AppNotification[];
  notify(notification: Omit<AppNotification, "id" | "createdAt" | "read">): void;
  markRead(id: string): void;
  clear(): void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const store = useNotificationStore();
  const value: NotificationContextValue = {
    notifications: store.notifications,
    notify: (notification) =>
      store.add({
        ...notification,
        id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
        read: false,
        createdAt: new Date().toISOString(),
      }),
    markRead: store.markRead,
    clear: store.clear,
  };
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotifications must be used within NotificationProvider");
  return context;
}
