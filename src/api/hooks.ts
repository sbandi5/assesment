"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import type { APIError } from "@/src/types";

export function useBaseQuery<TData>(options: UseQueryOptions<TData, APIError, TData, QueryKey>) {
  return useQuery(options);
}

export function useBaseMutation<TData, TVariables, TContext = unknown>(
  options: UseMutationOptions<TData, APIError, TVariables, TContext>,
) {
  return useMutation(options);
}

export function useInvalidateQueries() {
  const queryClient = useQueryClient();
  return (queryKey: QueryKey) => queryClient.invalidateQueries({ queryKey });
}
