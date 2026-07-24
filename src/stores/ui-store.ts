"use client";

import { create } from "zustand";

interface UIState {
  sidebarCollapsed: boolean;
  mobileNavigationOpen: boolean;
  routeLoading: boolean;
  setSidebarCollapsed(value: boolean): void;
  setMobileNavigationOpen(value: boolean): void;
  setRouteLoading(value: boolean): void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  mobileNavigationOpen: false,
  routeLoading: false,
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setMobileNavigationOpen: (mobileNavigationOpen) => set({ mobileNavigationOpen }),
  setRouteLoading: (routeLoading) => set({ routeLoading }),
}));
