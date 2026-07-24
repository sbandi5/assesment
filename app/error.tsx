"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset(): void;
}) {
  useEffect(() => {
    console.error("Route error", error);
  }, [error]);
  return (
    <main className="grid min-h-[70vh] place-items-center p-6 text-center">
      <div role="alert">
        <p className="text-muted-foreground text-sm font-medium">500</p>
        <h1 className="mt-2 text-2xl font-semibold">Unable to load this page</h1>
        <button
          className="bg-primary text-primary-foreground mt-4 rounded-md px-4 py-2"
          onClick={reset}
        >
          Try again
        </button>
      </div>
    </main>
  );
}
