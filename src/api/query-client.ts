import { QueryClient, type DefaultOptions } from "@tanstack/react-query";

export const queryDefaults: DefaultOptions = {
  queries: {
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      const status =
        typeof error === "object" && error !== null && "status" in error
          ? Number(error.status)
          : undefined;
      return status !== undefined && status < 500 ? false : failureCount < 2;
    },
  },
  mutations: { retry: false },
};

export function createApplicationQueryClient() {
  return new QueryClient({ defaultOptions: queryDefaults });
}
