"use client";

import { create } from "zustand";
import type { AppNotification } from "@/src/types";
import type { FeatureFlags } from "@/src/config/feature-flags";
import { defaultFeatureFlags } from "@/src/config/feature-flags";

export { useUIStore } from "./ui-store";

export const useNavigationStore = create<{
  previousPath?: string;
  activePath: string;
  setActivePath(path: string): void;
}>((set) => ({
  activePath: "/",
  setActivePath: (activePath) => set((state) => ({ previousPath: state.activePath, activePath })),
}));

export interface ModalDescriptor {
  id: string;
  type: string;
  props?: Record<string, unknown>;
}

export const useModalStore = create<{
  stack: ModalDescriptor[];
  open(modal: ModalDescriptor): void;
  close(id?: string): void;
  closeAll(): void;
}>((set) => ({
  stack: [],
  open: (modal) => set((state) => ({ stack: [...state.stack, modal] })),
  close: (id) =>
    set((state) => ({
      stack: id ? state.stack.filter((modal) => modal.id !== id) : state.stack.slice(0, -1),
    })),
  closeAll: () => set({ stack: [] }),
}));

export const useNotificationStore = create<{
  notifications: AppNotification[];
  add(notification: AppNotification): void;
  markRead(id: string): void;
  clear(): void;
}>((set) => ({
  notifications: [],
  add: (notification) =>
    set((state) => ({ notifications: [notification, ...state.notifications] })),
  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      ),
    })),
  clear: () => set({ notifications: [] }),
}));

export const useSearchStore = create<{
  query: string;
  open: boolean;
  recentQueries: string[];
  setQuery(query: string): void;
  setOpen(open: boolean): void;
  remember(query: string): void;
}>((set) => ({
  query: "",
  open: false,
  recentQueries: [],
  setQuery: (query) => set({ query }),
  setOpen: (open) => set({ open }),
  remember: (query) =>
    set((state) => ({
      recentQueries: [query, ...state.recentQueries.filter((item) => item !== query)].slice(0, 8),
    })),
}));

export const usePreferencesStore = create<{
  theme: "light" | "dark" | "system";
  compactMode: boolean;
  featureFlags: FeatureFlags;
  setTheme(theme: "light" | "dark" | "system"): void;
  setCompactMode(compactMode: boolean): void;
  setFeatureFlag(flag: keyof FeatureFlags, enabled: boolean): void;
}>((set) => ({
  theme: "system",
  compactMode: false,
  featureFlags: { ...defaultFeatureFlags },
  setTheme: (theme) => set({ theme }),
  setCompactMode: (compactMode) => set({ compactMode }),
  setFeatureFlag: (flag, enabled) =>
    set((state) => ({ featureFlags: { ...state.featureFlags, [flag]: enabled } })),
}));

export const useDocumentViewerStore = create<{
  documentId?: string;
  page: number;
  zoom: number;
  setDocument(id?: string): void;
  setPage(page: number): void;
  setZoom(zoom: number): void;
}>((set) => ({
  page: 1,
  zoom: 1,
  setDocument: (documentId) => set({ documentId, page: 1, zoom: 1 }),
  setPage: (page) => set({ page: Math.max(1, page) }),
  setZoom: (zoom) => set({ zoom: Math.min(3, Math.max(0.5, zoom)) }),
}));

export const useReviewPanelStore = create<{
  open: boolean;
  resourceId?: string;
  activeTab: string;
  openPanel(resourceId?: string): void;
  closePanel(): void;
  setActiveTab(activeTab: string): void;
}>((set) => ({
  open: false,
  activeTab: "summary",
  openPanel: (resourceId) => set({ open: true, resourceId }),
  closePanel: () => set({ open: false, resourceId: undefined }),
  setActiveTab: (activeTab) => set({ activeTab }),
}));
