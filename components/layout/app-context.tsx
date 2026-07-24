"use client";

import { createContext, useContext, useMemo, useState } from "react";
import {
  initialNotifications,
  navigationItems,
  quickActionsByRole,
} from "@/features/shared/api/navigation-data";
import type { AppNotification, AppRole } from "@/types/navigation";

interface AppContextValue {
  role: AppRole;
  setRole: (role: AppRole) => void;
  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;
  visibleNavigation: typeof navigationItems;
  quickActions: string[];
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<AppRole>("preparer");
  const [notifications, setNotifications] = useState(initialNotifications);
  const value = useMemo(
    () => ({
      role,
      setRole,
      notifications,
      markNotificationRead: (id: string) =>
        setNotifications((items) =>
          items.map((item) => (item.id === id ? { ...item, unread: false } : item)),
        ),
      markAllRead: () =>
        setNotifications((items) => items.map((item) => ({ ...item, unread: false }))),
      visibleNavigation: navigationItems.filter((item) => item.roles.includes(role)),
      quickActions: quickActionsByRole[role],
    }),
    [notifications, role],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
}
