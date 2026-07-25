from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    SmallInteger,
    String,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TenantMixin, UUIDMixin
from app.database.types import JSONBType, enum_type
from app.models.enums import (
    AIReviewActionType,
    AIRunState,
    HumanReviewStatus,
    RecommendationStatus,
    RiskLevel,
    ValidationResult,
    ValueType,
)

if TYPE_CHECKING:
    from app.models.document import Document, DocumentPage, DocumentVersion
    from app.models.identity import User
    from app.models.tax_return import TaxReturn
    from app.models.workflow import Task


class AIProcessingRun(UUIDMixin, TenantMixin, Base):
    __tablename__ = "ai_processing_runs"
    __table_args__ = (
        CheckConstraint(
            "return_id IS NOT NULL OR document_id IS NOT NULL OR document_version_id IS NOT NULL",
            name="processing_context_required",
        ),
        CheckConstraint(
            "completed_at IS NULL OR started_at IS NULL OR completed_at >= started_at",
            name="valid_processing_dates",
        ),
        Index("ix_ai_runs_state_created", "firm_id", "state", "created_at"),
        Index(
            "ix_ai_runs_document_processing",
            "firm_id",
            "document_version_id",
            "processing_type",
        ),
        Index("ix_ai_runs_return_state", "firm_id", "return_id", "state"),
    )

    return_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("tax_returns.id", ondelete="SET NULL"), nullable=True
    )
    document_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("documents.id", ondelete="SET NULL"), nullable=True
    )
    document_version_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("document_versions.id", ondelete="SET NULL"), nullable=True
    )
    processing_type: Mapped[str] = mapped_column(String(48), nullable=False)
    provider_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    model_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    model_version: Mapped[str | None] = mapped_column(String(100), nullable=True)
    pipeline_version: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[AIRunState] = mapped_column(
        enum_type(AIRunState, name="ai_run_state"), default=AIRunState.QUEUED, nullable=False
    )
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    input_metadata: Mapped[dict[str, object]] = mapped_column(
        JSONBType, default=dict, nullable=False
    )
    output_metadata: Mapped[dict[str, object]] = mapped_column(
        JSONBType, default=dict, nullable=False
    )
    error_code: Mapped[str | None] = mapped_column(String(80), nullable=True)
    error_details: Mapped[dict[str, object] | None] = mapped_column(JSONBType, nullable=True)
    token_usage: Mapped[dict[str, object]] = mapped_column(JSONBType, default=dict, nullable=False)
    cost_metadata: Mapped[dict[str, object]] = mapped_column(
        JSONBType, default=dict, nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    tax_return: Mapped["TaxReturn | None"] = relationship(lazy="selectin")
    document: Mapped["Document | None"] = relationship(
        back_populates="processing_runs", lazy="selectin"
    )
    document_version: Mapped["DocumentVersion | None"] = relationship(lazy="selectin")
    extracted_fields: Mapped[list["ExtractedField"]] = relationship(
        back_populates="processing_run", lazy="selectin"
    )
    recommendations: Mapped[list["AIRecommendation"]] = relationship(
        back_populates="processing_run", lazy="selectin"
    )


class ExtractedField(UUIDMixin, TenantMixin, Base):
    __tablename__ = "extracted_fields"
    __table_args__ = (
        CheckConstraint(
            "confidence_score IS NULL OR confidence_score BETWEEN 0 AND 1",
            name="valid_confidence",
        ),
        CheckConstraint(
            "(reviewed_by IS NULL) = (reviewed_at IS NULL)", name="review_fields_paired"
        ),
        Index("ix_extracted_fields_run_name", "firm_id", "processing_run_id", "field_name"),
        Index("ix_extracted_fields_confidence", "firm_id", "confidence_score"),
    )

    processing_run_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("ai_processing_runs.id", ondelete="CASCADE"), nullable=False
    )
    field_name: Mapped[str] = mapped_column(String(160), nullable=False)
    field_label: Mapped[str | None] = mapped_column(String(240), nullable=True)
    extracted_value: Mapped[str | None] = mapped_column(nullable=True)
    normalized_value: Mapped[dict[str, object] | None] = mapped_column(JSONBType, nullable=True)
    value_type: Mapped[ValueType] = mapped_column(
        enum_type(ValueType, name="value_type"), default=ValueType.TEXT, nullable=False
    )
    confidence_score: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    validation_result: Mapped[ValidationResult] = mapped_column(
        enum_type(ValidationResult, name="validation_result"),
        default=ValidationResult.NOT_VALIDATED,
        nullable=False,
    )
    human_review_status: Mapped[HumanReviewStatus] = mapped_column(
        enum_type(HumanReviewStatus, name="human_review_status"),
        default=HumanReviewStatus.PENDING,
        nullable=False,
    )
    human_corrected_value: Mapped[str | None] = mapped_column(nullable=True)
    reasoning_summary: Mapped[str | None] = mapped_column(nullable=True)
    reviewed_by: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    processing_run: Mapped[AIProcessingRun] = relationship(
        back_populates="extracted_fields", lazy="selectin"
    )
    evidence: Mapped[list["ExtractionEvidence"]] = relationship(
        back_populates="extracted_field",
        order_by="ExtractionEvidence.evidence_order",
        lazy="selectin",
    )
    recommendations: Mapped[list["AIRecommendation"]] = relationship(
        back_populates="extracted_field", lazy="selectin"
    )


class ExtractionEvidence(UUIDMixin, TenantMixin, Base):
    __tablename__ = "extraction_evidence"
    __table_args__ = (
        CheckConstraint(
            "(bbox_x IS NULL AND bbox_y IS NULL AND bbox_width IS NULL AND bbox_height IS NULL) "
            "OR (bbox_x IS NOT NULL AND bbox_y IS NOT NULL AND bbox_width IS NOT NULL "
            "AND bbox_height IS NOT NULL)",
            name="bbox_all_or_none",
        ),
        CheckConstraint(
            "bbox_x IS NULL OR (bbox_x BETWEEN 0 AND 1 AND bbox_y BETWEEN 0 AND 1 "
            "AND bbox_width BETWEEN 0 AND 1 AND bbox_height BETWEEN 0 AND 1 "
            "AND bbox_x + bbox_width <= 1 AND bbox_y + bbox_height <= 1)",
            name="bbox_normalized",
        ),
        Index(
            "ix_extraction_evidence_field_order", "firm_id", "extracted_field_id", "evidence_order"
        ),
        Index("ix_extraction_evidence_page", "firm_id", "document_page_id"),
    )

    extracted_field_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("extracted_fields.id", ondelete="CASCADE"), nullable=False
    )
    document_version_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("document_versions.id", ondelete="RESTRICT"), nullable=False
    )
    document_page_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("document_pages.id", ondelete="RESTRICT"), nullable=False
    )
    source_text: Mapped[str | None] = mapped_column(nullable=True)
    extraction_method: Mapped[str] = mapped_column(String(48), nullable=False)
    bbox_x: Mapped[Decimal | None] = mapped_column(Numeric(7, 6), nullable=True)
    bbox_y: Mapped[Decimal | None] = mapped_column(Numeric(7, 6), nullable=True)
    bbox_width: Mapped[Decimal | None] = mapped_column(Numeric(7, 6), nullable=True)
    bbox_height: Mapped[Decimal | None] = mapped_column(Numeric(7, 6), nullable=True)
    evidence_order: Mapped[int] = mapped_column(SmallInteger, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    extracted_field: Mapped[ExtractedField] = relationship(
        back_populates="evidence", lazy="selectin"
    )
    document_version: Mapped["DocumentVersion"] = relationship(lazy="selectin")
    document_page: Mapped["DocumentPage"] = relationship(lazy="selectin")


class AIRecommendation(UUIDMixin, TenantMixin, Base):
    __tablename__ = "ai_recommendations"
    __table_args__ = (
        CheckConstraint(
            "confidence_score IS NULL OR confidence_score BETWEEN 0 AND 1",
            name="valid_confidence",
        ),
        CheckConstraint(
            "(potential_tax_impact IS NULL) = (impact_currency IS NULL)",
            name="impact_currency_paired",
        ),
        Index(
            "ix_ai_recommendations_return_status_risk",
            "firm_id",
            "return_id",
            "status",
            "risk_level",
        ),
        Index("ix_ai_recommendations_confidence", "firm_id", "confidence_score"),
    )

    processing_run_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("ai_processing_runs.id", ondelete="RESTRICT"), nullable=False
    )
    return_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("tax_returns.id", ondelete="RESTRICT"), nullable=False
    )
    document_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("documents.id", ondelete="SET NULL"), nullable=True
    )
    extracted_field_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("extracted_fields.id", ondelete="SET NULL"), nullable=True
    )
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    summary: Mapped[str] = mapped_column(nullable=False)
    detailed_explanation: Mapped[str | None] = mapped_column(nullable=True)
    confidence_score: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    risk_level: Mapped[RiskLevel] = mapped_column(
        enum_type(RiskLevel, name="risk_level"), default=RiskLevel.MEDIUM, nullable=False
    )
    status: Mapped[RecommendationStatus] = mapped_column(
        enum_type(RecommendationStatus, name="recommendation_status"),
        default=RecommendationStatus.PENDING_REVIEW,
        nullable=False,
    )
    suggested_action: Mapped[str | None] = mapped_column(nullable=True)
    potential_tax_impact: Mapped[Decimal | None] = mapped_column(Numeric(18, 2), nullable=True)
    impact_currency: Mapped[str | None] = mapped_column(String(3), nullable=True)
    generation_metadata: Mapped[dict[str, object]] = mapped_column(
        JSONBType, default=dict, nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    processing_run: Mapped[AIProcessingRun] = relationship(
        back_populates="recommendations", lazy="selectin"
    )
    tax_return: Mapped["TaxReturn"] = relationship(lazy="selectin")
    document: Mapped["Document | None"] = relationship(
        back_populates="recommendations", lazy="selectin"
    )
    extracted_field: Mapped[ExtractedField | None] = relationship(
        back_populates="recommendations", lazy="selectin"
    )
    evidence: Mapped[list["RecommendationEvidence"]] = relationship(
        back_populates="recommendation",
        order_by="RecommendationEvidence.evidence_order",
        lazy="selectin",
    )
    review_actions: Mapped[list["AIReviewAction"]] = relationship(
        back_populates="recommendation",
        order_by="AIReviewAction.created_at",
        lazy="selectin",
    )
    tasks: Mapped[list["Task"]] = relationship(back_populates="recommendation", lazy="selectin")


class RecommendationEvidence(UUIDMixin, TenantMixin, Base):
    __tablename__ = "recommendation_evidence"
    __table_args__ = (
        UniqueConstraint(
            "firm_id",
            "recommendation_id",
            "evidence_order",
            name="uq_recommendation_evidence_order",
        ),
        CheckConstraint(
            "extracted_field_id IS NOT NULL OR document_page_id IS NOT NULL "
            "OR rationale IS NOT NULL",
            name="recommendation_evidence_required",
        ),
    )

    recommendation_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("ai_recommendations.id", ondelete="CASCADE"), nullable=False
    )
    extracted_field_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("extracted_fields.id", ondelete="SET NULL"), nullable=True
    )
    document_page_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("document_pages.id", ondelete="SET NULL"), nullable=True
    )
    evidence_type: Mapped[str] = mapped_column(String(32), nullable=False)
    excerpt: Mapped[str | None] = mapped_column(nullable=True)
    rationale: Mapped[str | None] = mapped_column(nullable=True)
    evidence_order: Mapped[int] = mapped_column(SmallInteger, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    recommendation: Mapped[AIRecommendation] = relationship(
        back_populates="evidence", lazy="selectin"
    )
    extracted_field: Mapped[ExtractedField | None] = relationship(lazy="selectin")
    document_page: Mapped["DocumentPage | None"] = relationship(lazy="selectin")


class AIReviewAction(UUIDMixin, TenantMixin, Base):
    __tablename__ = "ai_review_actions"
    __table_args__ = (
        CheckConstraint(
            "previous_status <> new_status OR action = 'edited'", name="valid_review_transition"
        ),
        Index("ix_ai_review_actions_recommendation", "firm_id", "recommendation_id", "created_at"),
    )

    recommendation_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("ai_recommendations.id", ondelete="CASCADE"), nullable=False
    )
    reviewer_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    action: Mapped[AIReviewActionType] = mapped_column(
        enum_type(AIReviewActionType, name="ai_review_action"), nullable=False
    )
    previous_status: Mapped[RecommendationStatus] = mapped_column(
        enum_type(RecommendationStatus, name="ai_review_previous_status"), nullable=False
    )
    new_status: Mapped[RecommendationStatus] = mapped_column(
        enum_type(RecommendationStatus, name="ai_review_new_status"), nullable=False
    )
    previous_state: Mapped[dict[str, object]] = mapped_column(
        JSONBType, default=dict, nullable=False
    )
    new_state: Mapped[dict[str, object]] = mapped_column(JSONBType, default=dict, nullable=False)
    reviewer_note: Mapped[str | None] = mapped_column(nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    recommendation: Mapped[AIRecommendation] = relationship(
        back_populates="review_actions", lazy="selectin"
    )
    reviewer: Mapped["User"] = relationship(lazy="selectin")
