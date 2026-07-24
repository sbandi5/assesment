"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function SkipNavigation({ targetId = "main-content" }: { targetId?: string }) {
  return (
    <a
      href={`#${targetId}`}
      className="bg-background text-foreground focus:ring-ring fixed top-3 left-3 z-[100] -translate-y-20 rounded-md px-4 py-2 shadow-lg focus:translate-y-0 focus:ring-2"
    >
      Skip to main content
    </a>
  );
}

export function FocusOnNavigation({
  routeKey,
  children,
}: {
  routeKey: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, [routeKey]);
  return (
    <div ref={ref} tabIndex={-1}>
      {children}
    </div>
  );
}
