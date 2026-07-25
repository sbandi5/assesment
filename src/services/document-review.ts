import { request } from "@/src/api/client";
import { environment } from "@/src/config/env";
import { mockDocumentReviewService } from "./document-review.mock";

export type DocumentProcessingStatus = "pending" | "queued" | "processing" | "processed" | "failed";
export type DocumentReviewStatus = "unreviewed" | "needs_review" | "verified" | "rejected";
export type RecommendationStatus =
  "pending_review" | "accepted" | "rejected" | "edited" | "deferred" | "reopened" | "superseded";

export interface BackendPagination {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface BackendAPIResponse<T> {
  success: boolean;
  message: string;
  data: T;
  metadata: {
    request_id?: string;
    api_version: string;
    pagination?: BackendPagination;
  };
  errors: Array<{ code: string; message: string; details?: unknown }>;
}

export interface DocumentListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  documentType?: string;
  processingStatus?: DocumentProcessingStatus;
  reviewStatus?: DocumentReviewStatus;
  taxYear?: number;
  clientId?: string;
}

export interface APIDocumentSummary {
  id: string;
  client_id: string | null;
  primary_return_id: string | null;
  display_name: string;
  document_type: string;
  tax_year: number | null;
  processing_status: DocumentProcessingStatus;
  review_status: DocumentReviewStatus;
  upload_source: string;
  page_count: number;
  created_at: string;
  updated_at: string;
}

export interface APIDocumentVersion {
  id: string;
  version_number: number;
  original_filename: string;
  mime_type: string;
  file_size_bytes: number;
  created_at: string;
}

export interface APIDocumentDetail extends APIDocumentSummary {
  current_version_id: string | null;
  versions: APIDocumentVersion[];
}

export interface APIDocumentPage {
  id: string;
  document_version_id: string;
  page_number: number;
  width_pixels: number | null;
  height_pixels: number | null;
  rotation_degrees: number;
  text_storage_key: string | null;
  created_at: string;
}

export interface APIExtractedField {
  id: string;
  field_name: string;
  field_label: string | null;
  extracted_value: string | null;
  normalized_value: Record<string, unknown> | null;
  value_type: string;
  confidence_score: string | number | null;
  validation_result: string;
  human_review_status: string;
  human_corrected_value: string | null;
  reasoning_summary: string | null;
}

export interface APIRecommendationEvidence {
  id: string;
  extracted_field_id: string | null;
  document_page_id: string | null;
  evidence_type: string;
  excerpt: string | null;
  rationale: string | null;
  evidence_order: number;
}

export interface APIReviewAction {
  id: string;
  reviewer_id: string;
  action: string;
  previous_status: RecommendationStatus;
  new_status: RecommendationStatus;
  reviewer_note: string | null;
  created_at: string;
}

export interface APIRecommendation {
  id: string;
  processing_run_id: string;
  return_id: string;
  document_id: string | null;
  category: string;
  title: string;
  summary: string;
  detailed_explanation: string | null;
  confidence_score: string | number | null;
  risk_level: "low" | "medium" | "high" | "critical";
  status: RecommendationStatus;
  suggested_action: string | null;
  potential_tax_impact: string | number | null;
  impact_currency: string | null;
  created_at: string;
  extracted_field: APIExtractedField | null;
  evidence: APIRecommendationEvidence[];
  review_actions: APIReviewAction[];
}

export interface RecommendationUpdatePayload {
  reviewer_id: string;
  title?: string;
  summary?: string;
  detailed_explanation?: string;
  suggested_action?: string;
  risk_level?: "low" | "medium" | "high" | "critical";
  reviewer_note?: string;
}

const toQueryParams = (params: DocumentListParams) => ({
  page: params.page,
  page_size: params.pageSize,
  search: params.search || undefined,
  document_type: params.documentType,
  processing_status: params.processingStatus,
  review_status: params.reviewStatus,
  tax_year: params.taxYear,
  client_id: params.clientId,
});

export const documentReviewService = {
  listDocuments(params: DocumentListParams = {}, signal?: AbortSignal) {
    if (environment.useMockDocumentApi) {
      return mockDocumentReviewService.listDocuments(params, signal);
    }
    return request<BackendAPIResponse<APIDocumentSummary[]>>(
      { method: "GET", url: "/documents", params: toQueryParams(params) },
      signal,
    );
  },
  getDocument(documentId: string, signal?: AbortSignal) {
    if (environment.useMockDocumentApi) {
      return mockDocumentReviewService.getDocument(documentId, signal);
    }
    return request<BackendAPIResponse<APIDocumentDetail>>(
      { method: "GET", url: `/documents/${documentId}` },
      signal,
    );
  },
  listPages(documentId: string, signal?: AbortSignal) {
    if (environment.useMockDocumentApi) {
      return mockDocumentReviewService.listPages(documentId, signal);
    }
    return request<BackendAPIResponse<APIDocumentPage[]>>(
      { method: "GET", url: `/documents/${documentId}/pages` },
      signal,
    );
  },
  listRecommendations(documentId: string, signal?: AbortSignal) {
    if (environment.useMockDocumentApi) {
      return mockDocumentReviewService.listRecommendations(documentId, signal);
    }
    return request<BackendAPIResponse<APIRecommendation[]>>(
      { method: "GET", url: `/documents/${documentId}/recommendations` },
      signal,
    );
  },
  updateRecommendation(
    recommendationId: string,
    payload: RecommendationUpdatePayload,
    signal?: AbortSignal,
  ) {
    if (environment.useMockDocumentApi) {
      return mockDocumentReviewService.updateRecommendation(recommendationId, payload, signal);
    }
    return request<BackendAPIResponse<APIRecommendation>, RecommendationUpdatePayload>(
      { method: "PATCH", url: `/recommendations/${recommendationId}`, data: payload },
      signal,
    );
  },
  decideRecommendation(
    recommendationId: string,
    decision: "accept" | "reject",
    reviewerId: string,
    signal?: AbortSignal,
  ) {
    if (environment.useMockDocumentApi) {
      return mockDocumentReviewService.decideRecommendation(
        recommendationId,
        decision,
        reviewerId,
        signal,
      );
    }
    return request<
      BackendAPIResponse<APIRecommendation>,
      { reviewer_id: string; reviewer_note?: string }
    >(
      {
        method: "POST",
        url: `/recommendations/${recommendationId}/${decision}`,
        data: { reviewer_id: reviewerId },
      },
      signal,
    );
  },
};
