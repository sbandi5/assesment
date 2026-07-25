"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/src/api/query-keys";
import { environment } from "@/src/config/env";
import {
  documentReviewService,
  type APIRecommendation,
  type BackendAPIResponse,
  type DocumentListParams,
  type RecommendationUpdatePayload,
} from "@/src/services/document-review";
import type { APIError } from "@/src/types";

export function useDocuments(params: DocumentListParams = {}) {
  return useQuery({
    queryKey: queryKeys.documents.list(params),
    queryFn: ({ signal }) => documentReviewService.listDocuments(params, signal),
    placeholderData: (previous) => previous,
  });
}

export function useDocument(documentId?: string) {
  return useQuery({
    queryKey: queryKeys.documents.detail(documentId ?? "none"),
    queryFn: ({ signal }) => documentReviewService.getDocument(documentId!, signal),
    enabled: Boolean(documentId),
  });
}

export function useDocumentPages(documentId?: string) {
  return useQuery({
    queryKey: queryKeys.documents.pages(documentId ?? "none"),
    queryFn: ({ signal }) => documentReviewService.listPages(documentId!, signal),
    enabled: Boolean(documentId),
  });
}

export function useDocumentRecommendations(documentId?: string) {
  return useQuery({
    queryKey: queryKeys.documents.recommendations(documentId ?? "none"),
    queryFn: ({ signal }) => documentReviewService.listRecommendations(documentId!, signal),
    enabled: Boolean(documentId),
  });
}

interface MutationFeedback {
  success(message: string): void;
  error(message: string): void;
}

interface OptimisticContext {
  previous?: BackendAPIResponse<APIRecommendation[]>;
}

export function useRecommendationDecision(documentId: string, feedback: MutationFeedback) {
  const queryClient = useQueryClient();
  const recommendationsKey = queryKeys.documents.recommendations(documentId);
  return useMutation<
    BackendAPIResponse<APIRecommendation>,
    APIError,
    { recommendationId: string; decision: "accept" | "reject" },
    OptimisticContext
  >({
    mutationFn: ({ recommendationId, decision }) =>
      documentReviewService.decideRecommendation(
        recommendationId,
        decision,
        environment.reviewerId,
      ),
    onMutate: async ({ recommendationId, decision }) => {
      await queryClient.cancelQueries({ queryKey: recommendationsKey });
      const previous =
        queryClient.getQueryData<BackendAPIResponse<APIRecommendation[]>>(recommendationsKey);
      queryClient.setQueryData<BackendAPIResponse<APIRecommendation[]>>(
        recommendationsKey,
        (current) =>
          current
            ? {
                ...current,
                data: current.data.map((recommendation) =>
                  recommendation.id === recommendationId
                    ? {
                        ...recommendation,
                        status: decision === "accept" ? "accepted" : "rejected",
                      }
                    : recommendation,
                ),
              }
            : current,
      );
      return { previous };
    },
    onError: (error, _, context) => {
      if (context?.previous) queryClient.setQueryData(recommendationsKey, context.previous);
      feedback.error(error.message);
    },
    onSuccess: (response) => feedback.success(response.message),
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: recommendationsKey }),
        queryClient.invalidateQueries({ queryKey: queryKeys.documents.detail(documentId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.documents.all() }),
      ]);
    },
  });
}

export function useRecommendationUpdate(documentId: string, feedback: MutationFeedback) {
  const queryClient = useQueryClient();
  return useMutation<
    BackendAPIResponse<APIRecommendation>,
    APIError,
    { recommendationId: string; payload: Omit<RecommendationUpdatePayload, "reviewer_id"> }
  >({
    mutationFn: ({ recommendationId, payload }) =>
      documentReviewService.updateRecommendation(recommendationId, {
        ...payload,
        reviewer_id: environment.reviewerId,
      }),
    onSuccess: async (response) => {
      feedback.success(response.message);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.documents.recommendations(documentId),
      });
    },
    onError: (error) => feedback.error(error.message),
  });
}
