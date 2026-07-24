"use client";

import { Suspense, type ReactNode } from "react";

export function LoadingOverlay({
  visible,
  label = "Loading",
}: {
  visible: boolean;
  label?: string;
}) {
  if (!visible) return null;
  return (
    <div
      className="bg-background/70 fixed inset-0 z-50 grid place-items-center backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <span className="border-muted border-t-primary size-8 animate-spin rounded-full border-2" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function ProgressBar({ active }: { active: boolean }) {
  return (
    <div
      className="fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden"
      role={active ? "progressbar" : undefined}
      aria-label={active ? "Page loading" : undefined}
    >
      {active ? <div className="bg-primary h-full w-1/3 animate-pulse rounded-full" /> : null}
    </div>
  );
}

export const RouteLoader = ProgressBar;

export function SuspenseBoundary({
  children,
  fallback = (
    <div className="bg-muted h-24 animate-pulse rounded-lg" aria-label="Loading content" />
  ),
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return <Suspense fallback={fallback}>{children}</Suspense>;
}
