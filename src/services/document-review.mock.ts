import { environment } from "@/src/config/env";
import type {
  APIDocumentDetail,
  APIDocumentPage,
  APIDocumentSummary,
  APIRecommendation,
  BackendAPIResponse,
  DocumentListParams,
  RecommendationUpdatePayload,
} from "./document-review";

const now = "2026-07-24T16:34:00-06:00";

const documents: APIDocumentDetail[] = [
  documentFixture("doc-1040", "2024 Form 1040.pdf", "form_1040", 2, "needs_review"),
  documentFixture("doc-w2", "Acme Corp W-2.pdf", "form_w_2", 1, "verified"),
  {
    ...documentFixture("doc-1099", "Vanguard 1099-DIV.pdf", "form_1099_div", 4, "unreviewed"),
    processing_status: "processing",
  },
  documentFixture("doc-k1", "Atlas Ventures K-1.pdf", "schedule_k_1", 6, "verified"),
];

let recommendations: APIRecommendation[] = [
  recommendationFixture(
    "rec-wages",
    "doc-1040",
    "Wages, salaries, tips",
    "wages",
    "$124,500.00",
    "$128,450.00",
    0.98,
    "The total should include wages reported by both employers.",
    "Acme Corp W-2 · Box 1",
    "Wages, tips, other compensation: $88,450.00",
  ),
  recommendationFixture(
    "rec-interest",
    "doc-1040",
    "Taxable interest",
    "interest",
    "$1,240.00",
    "$1,842.00",
    0.92,
    "A second 1099-INT amount appears to be missing from the reported total.",
    "First National 1099-INT · Box 1",
    "Interest income: $602.00",
  ),
  recommendationFixture(
    "rec-dividends",
    "doc-1040",
    "Qualified dividends",
    "dividends",
    "$3,108.00",
    "$2,860.00",
    0.74,
    "The imported total appears to include non-qualified distributions.",
    "Vanguard 1099-DIV · Box 1b",
    "Qualified dividends: $2,860.00",
  ),
];

export const mockDocumentReviewService = {
  async listDocuments(params: DocumentListParams = {}, signal?: AbortSignal) {
    await wait(signal);
    const needle = params.search?.trim().toLowerCase();
    const filtered = documents.filter(
      (document) =>
        (!needle ||
          `${document.display_name} ${document.document_type}`.toLowerCase().includes(needle)) &&
        (!params.documentType || document.document_type === params.documentType) &&
        (!params.processingStatus || document.processing_status === params.processingStatus) &&
        (!params.reviewStatus || document.review_status === params.reviewStatus),
    );
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 20;
    const start = (page - 1) * pageSize;
    return response(
      filtered.slice(start, start + pageSize).map(toSummary),
      "Documents loaded.",
      pagination(page, pageSize, filtered.length),
    );
  },

  async getDocument(documentId: string, signal?: AbortSignal) {
    await wait(signal);
    return response(requireDocument(documentId), "Document loaded.");
  },

  async listPages(documentId: string, signal?: AbortSignal) {
    await wait(signal);
    const document = requireDocument(documentId);
    const pages: APIDocumentPage[] = Array.from({ length: document.page_count }, (_, index) => ({
      id: `${documentId}-page-${index + 1}`,
      document_version_id: `${documentId}-version-1`,
      page_number: index + 1,
      width_pixels: 1275,
      height_pixels: 1650,
      rotation_degrees: 0,
      text_storage_key: null,
      created_at: now,
    }));
    return response(pages, "Document pages loaded.");
  },

  async listRecommendations(documentId: string, signal?: AbortSignal) {
    await wait(signal);
    requireDocument(documentId);
    return response(
      recommendations.filter((recommendation) => recommendation.document_id === documentId),
      "Recommendations loaded.",
    );
  },

  async updateRecommendation(
    recommendationId: string,
    payload: RecommendationUpdatePayload,
    signal?: AbortSignal,
  ) {
    await wait(signal);
    const recommendation = requireRecommendation(recommendationId);
    const updated: APIRecommendation = {
      ...recommendation,
      title: payload.title ?? recommendation.title,
      summary: payload.summary ?? recommendation.summary,
      detailed_explanation:
        payload.detailed_explanation ?? recommendation.detailed_explanation,
      suggested_action: payload.suggested_action ?? recommendation.suggested_action,
      risk_level: payload.risk_level ?? recommendation.risk_level,
      status: "edited",
    };
    recommendations = recommendations.map((item) => (item.id === recommendationId ? updated : item));
    return response(updated, "Recommendation updated.");
  },

  async decideRecommendation(
    recommendationId: string,
    decision: "accept" | "reject",
    reviewerId: string,
    signal?: AbortSignal,
  ) {
    await wait(signal);
    const recommendation = requireRecommendation(recommendationId);
    const updated: APIRecommendation = {
      ...recommendation,
      status: decision === "accept" ? "accepted" : "rejected",
      review_actions: [
        ...recommendation.review_actions,
        {
          id: `${recommendationId}-${decision}`,
          reviewer_id: reviewerId,
          action: decision,
          previous_status: recommendation.status,
          new_status: decision === "accept" ? "accepted" : "rejected",
          reviewer_note: null,
          created_at: now,
        },
      ],
    };
    recommendations = recommendations.map((item) => (item.id === recommendationId ? updated : item));
    return response(updated, `Recommendation ${decision === "accept" ? "accepted" : "rejected"}.`);
  },
};

function documentFixture(
  id: string,
  displayName: string,
  documentType: string,
  pageCount: number,
  reviewStatus: APIDocumentDetail["review_status"],
): APIDocumentDetail {
  return {
    id,
    client_id: "client-olivia-martin",
    primary_return_id: "RET-2024-0184",
    display_name: displayName,
    document_type: documentType,
    tax_year: 2024,
    processing_status: "processed",
    review_status: reviewStatus,
    upload_source: "reviewer_demo",
    page_count: pageCount,
    current_version_id: `${id}-version-1`,
    versions: [
      {
        id: `${id}-version-1`,
        version_number: 1,
        original_filename: displayName,
        mime_type: "application/pdf",
        file_size_bytes: 1_842_112,
        created_at: now,
      },
    ],
    created_at: now,
    updated_at: now,
  };
}

function recommendationFixture(
  id: string,
  documentId: string,
  title: string,
  fieldName: string,
  originalValue: string,
  suggestedValue: string,
  confidence: number,
  explanation: string,
  rationale: string,
  excerpt: string,
): APIRecommendation {
  return {
    id,
    processing_run_id: "run-demo-1",
    return_id: "RET-2024-0184",
    document_id: documentId,
    category: "tax_field_correction",
    title,
    summary: explanation,
    detailed_explanation: explanation,
    confidence_score: confidence,
    risk_level: confidence < 0.8 ? "medium" : "low",
    status: "pending_review",
    suggested_action: suggestedValue,
    potential_tax_impact: null,
    impact_currency: "USD",
    created_at: now,
    extracted_field: {
      id: `${id}-field`,
      field_name: fieldName,
      field_label: title,
      extracted_value: originalValue,
      normalized_value: null,
      value_type: "currency",
      confidence_score: confidence,
      validation_result: "review_required",
      human_review_status: "pending",
      human_corrected_value: null,
      reasoning_summary: explanation,
    },
    evidence: [
      {
        id: `${id}-evidence`,
        extracted_field_id: `${id}-field`,
        document_page_id: `${documentId}-page-1`,
        evidence_type: "document_excerpt",
        excerpt,
        rationale,
        evidence_order: 1,
      },
    ],
    review_actions: [],
  };
}

function toSummary(document: APIDocumentDetail): APIDocumentSummary {
  return {
    id: document.id,
    client_id: document.client_id,
    primary_return_id: document.primary_return_id,
    display_name: document.display_name,
    document_type: document.document_type,
    tax_year: document.tax_year,
    processing_status: document.processing_status,
    review_status: document.review_status,
    upload_source: document.upload_source,
    page_count: document.page_count,
    created_at: document.created_at,
    updated_at: document.updated_at,
  };
}

function requireDocument(documentId: string) {
  const document = documents.find((item) => item.id === documentId);
  if (!document) throw new Error("Document not found.");
  return document;
}

function requireRecommendation(recommendationId: string) {
  const recommendation = recommendations.find((item) => item.id === recommendationId);
  if (!recommendation) throw new Error("Recommendation not found.");
  return recommendation;
}

function pagination(page: number, pageSize: number, total: number) {
  return {
    page,
    page_size: pageSize,
    total,
    total_pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

function response<T>(
  data: T,
  message: string,
  paginationMetadata?: BackendAPIResponse<T>["metadata"]["pagination"],
): BackendAPIResponse<T> {
  return {
    success: true,
    message,
    data,
    metadata: {
      api_version: "mock-v1",
      pagination: paginationMetadata,
    },
    errors: [],
  };
}

async function wait(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("The request was aborted.", "AbortError");
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(resolve, environment.mockApiDelayMs);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timeout);
        reject(new DOMException("The request was aborted.", "AbortError"));
      },
      { once: true },
    );
  });
}
