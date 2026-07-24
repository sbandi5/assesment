"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { registerAccessTokenResolver } from "@/src/api/client";
import type { User } from "@/src/types";

interface AuthenticationContextValue {
  user: User | null;
  status: "anonymous" | "authenticated" | "loading";
  accessToken: string | null;
  setPlaceholderSession(user: User | null, accessToken?: string | null): void;
}

const AuthenticationContext = createContext<AuthenticationContextValue | null>(null);

export function AuthenticationProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  useEffect(() => {
    registerAccessTokenResolver(() => accessToken);
    return () => registerAccessTokenResolver(undefined);
  }, [accessToken]);
  const value = useMemo<AuthenticationContextValue>(
    () => ({
      user,
      accessToken,
      status: user ? "authenticated" : "anonymous",
      setPlaceholderSession: (nextUser, nextToken = null) => {
        setUser(nextUser);
        setAccessToken(nextToken);
      },
    }),
    [accessToken, user],
  );
  return <AuthenticationContext.Provider value={value}>{children}</AuthenticationContext.Provider>;
}

export function useAuthentication() {
  const context = useContext(AuthenticationContext);
  if (!context) throw new Error("useAuthentication must be used within AuthenticationProvider");
  return context;
}
