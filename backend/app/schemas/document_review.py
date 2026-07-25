from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.enums import (
    DocumentProcessingStatus,
    DocumentReviewStatus,
    DocumentType,
    RecommendationStatus,
    RiskLevel,
)


class DocumentListFilters(BaseModel):
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
    search: str | None = Field(default=None, min_length=1, max_length=200)
    document_type: DocumentType | None = None
    processing_status: DocumentProcessingStatus | None = None
    review_status: DocumentReviewStatus | None = None
    tax_year: int | None = Field(default=None, ge=1900, le=2100)
    client_id: UUID | None = None


class DocumentSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    client_id: UUID | None
    primary_return_id: UUID | None
    display_name: str
    document_type: DocumentType
    tax_year: int | None
    processing_status: DocumentProcessingStatus
    review_status: DocumentReviewStatus
    upload_source: str
    page_count: int
    created_at: datetime
    updated_at: datetime


class DocumentVersionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    version_number: int
    original_filename: str
    mime_type: str
    file_size_bytes: int
    created_at: datetime


class DocumentDetail(DocumentSummary):
    current_version_id: UUID | None
    versions: list[DocumentVersionResponse] = Field(default_factory=list)


class DocumentPageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    document_version_id: UUID
    page_number: int
    width_pixels: int | None
    height_pixels: int | None
    rotation_degrees: int
    text_storage_key: str | None
    created_at: datetime


class ExtractedFieldResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    field_name: str
    field_label: str | None
    extracted_value: str | None
    normalized_value: dict[str, object] | None
    value_type: str
    confidence_score: Decimal | None
    validation_result: str
    human_review_status: str
    human_corrected_value: str | None
    reasoning_summary: str | None


class RecommendationEvidenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    extracted_field_id: UUID | None
    document_page_id: UUID | None
    evidence_type: str
    excerpt: str | None
    rationale: str | None
    evidence_order: int


class ReviewActionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    reviewer_id: UUID
    action: str
    previous_status: RecommendationStatus
    new_status: RecommendationStatus
    reviewer_note: str | None
    created_at: datetime


class RecommendationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    processing_run_id: UUID
    return_id: UUID
    document_id: UUID | None
    category: str
    title: str
    summary: str
    detailed_explanation: str | None
    confidence_score: Decimal | None
    risk_level: RiskLevel
    status: RecommendationStatus
    suggested_action: str | None
    potential_tax_impact: Decimal | None
    impact_currency: str | None
    created_at: datetime
    extracted_field: ExtractedFieldResponse | None = None
    evidence: list[RecommendationEvidenceResponse] = Field(default_factory=list)
    review_actions: list[ReviewActionResponse] = Field(default_factory=list)


class RecommendationUpdate(BaseModel):
    reviewer_id: UUID
    title: str | None = Field(default=None, min_length=1, max_length=240)
    summary: str | None = Field(default=None, min_length=1)
    detailed_explanation: str | None = None
    suggested_action: str | None = None
    risk_level: RiskLevel | None = None
    reviewer_note: str | None = Field(default=None, max_length=2000)

    @model_validator(mode="after")
    def require_update(self) -> "RecommendationUpdate":
        editable = (
            self.title,
            self.summary,
            self.detailed_explanation,
            self.suggested_action,
            self.risk_level,
        )
        if all(value is None for value in editable):
            raise ValueError("At least one editable recommendation field is required.")
        return self


class RecommendationDecision(BaseModel):
    reviewer_id: UUID
    reviewer_note: str | None = Field(default=None, max_length=2000)
