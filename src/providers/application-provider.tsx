"use client";

import { createContext, useContext, useMemo } from "react";
import { defaultFeatureFlags, type FeatureFlags } from "@/src/config/feature-flags";
import { environment } from "@/src/config/env";

const ApplicationContext = createContext<{
  appName: string;
  environment: string;
  featureFlags: FeatureFlags;
} | null>(null);

export function ApplicationProvider({ children }: { children: React.ReactNode }) {
  const value = useMemo(
    () => ({
      appName: environment.appName,
      environment: environment.appEnvironment,
      featureFlags: { ...defaultFeatureFlags },
    }),
    [],
  );
  return <ApplicationContext.Provider value={value}>{children}</ApplicationContext.Provider>;
}

export function useApplication() {
  const context = useContext(ApplicationContext);
  if (!context) throw new Error("useApplication must be used within ApplicationProvider");
  return context;
}
