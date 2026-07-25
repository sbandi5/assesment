from datetime import date, datetime
from decimal import Decimal
from enum import StrEnum
from typing import Annotated, Literal
from uuid import UUID

from fastapi import Query
from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.enums import (
    AIRunState,
    ClientStatus,
    ClientType,
    Priority,
    RecommendationStatus,
    ReturnStatus,
    ReturnType,
    RiskLevel,
    TaskStatus,
)


class SortDirection(StrEnum):
    ASC = "asc"
    DESC = "desc"


class PaginationQuery(BaseModel):
    page: int = Field(default=1, ge=1, description="One-based page number.")
    page_size: int = Field(default=25, ge=1, le=100, description="Records per page.")
    sort_direction: SortDirection = SortDirection.DESC


class ClientListQuery(PaginationQuery):
    firm_id: UUID
    search: str | None = Field(default=None, min_length=1, max_length=200)
    status: ClientStatus | None = None
    client_type: ClientType | None = None
    sort_by: Literal["display_name", "client_code", "status", "created_at", "updated_at"] = (
        "created_at"
    )


class ReturnListQuery(PaginationQuery):
    firm_id: UUID
    client_id: UUID | None = None
    tax_year: int | None = Field(default=None, ge=1900, le=2100)
    status: ReturnStatus | None = None
    return_type: ReturnType | None = None
    priority: Priority | None = None
    sort_by: Literal[
        "tax_year", "current_status", "priority", "filing_deadline", "created_at", "updated_at"
    ] = "updated_at"


class TaskListQuery(PaginationQuery):
    firm_id: UUID
    search: str | None = Field(default=None, min_length=1, max_length=200)
    status: TaskStatus | None = None
    priority: Priority | None = None
    assignee_id: UUID | None = None
    client_id: UUID | None = None
    return_id: UUID | None = None
    overdue: bool | None = None
    sort_by: Literal["title", "status", "priority", "due_at", "created_at", "updated_at"] = "due_at"


class NotificationListQuery(PaginationQuery):
    firm_id: UUID
    recipient_id: UUID
    unread_only: bool = False
    event_type: str | None = Field(default=None, min_length=1, max_length=64)
    created_from: datetime | None = None
    created_to: datetime | None = None
    sort_by: Literal["created_at", "event_type", "read_at"] = "created_at"

    @model_validator(mode="after")
    def validate_range(self) -> "NotificationListQuery":
        if self.created_from and self.created_to and self.created_from > self.created_to:
            raise ValueError("created_from must be before created_to.")
        return self


class AIRunListQuery(PaginationQuery):
    firm_id: UUID
    state: AIRunState | None = None
    processing_type: str | None = Field(default=None, min_length=1, max_length=48)
    return_id: UUID | None = None
    document_id: UUID | None = None
    sort_by: Literal["created_at", "state", "processing_type", "completed_at"] = "created_at"


class RecommendationListQuery(PaginationQuery):
    firm_id: UUID
    status: RecommendationStatus | None = None
    risk_level: RiskLevel | None = None
    return_id: UUID | None = None
    document_id: UUID | None = None
    min_confidence: Decimal | None = Field(default=None, ge=0, le=1)
    max_confidence: Decimal | None = Field(default=None, ge=0, le=1)
    category: str | None = Field(default=None, min_length=1, max_length=64)
    sort_by: Literal["created_at", "confidence_score", "risk_level", "status"] = "created_at"

    @model_validator(mode="after")
    def validate_confidence_range(self) -> "RecommendationListQuery":
        if (
            self.min_confidence is not None
            and self.max_confidence is not None
            and self.min_confidence > self.max_confidence
        ):
            raise ValueError("min_confidence must not exceed max_confidence.")
        return self


class FirmScopeQuery(BaseModel):
    firm_id: UUID


class DashboardQuery(FirmScopeQuery):
    assignee_id: UUID | None = None
    tax_year: int | None = Field(default=None, ge=1900, le=2100)


ClientListFilters = Annotated[ClientListQuery, Query()]
ReturnListFilters = Annotated[ReturnListQuery, Query()]
TaskListFilters = Annotated[TaskListQuery, Query()]
NotificationListFilters = Annotated[NotificationListQuery, Query()]
AIRunListFilters = Annotated[AIRunListQuery, Query()]
RecommendationListFilters = Annotated[RecommendationListQuery, Query()]
FirmScope = Annotated[FirmScopeQuery, Query()]
DashboardFilters = Annotated[DashboardQuery, Query()]


class ClientResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    firm_id: UUID
    client_code: str
    client_type: ClientType
    display_name: str
    legal_name: str | None
    status: ClientStatus
    metadata: dict[str, object] = Field(validation_alias="metadata_")
    created_at: datetime
    updated_at: datetime


class TaxReturnResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    firm_id: UUID
    client_id: UUID
    tax_year: int
    return_type: ReturnType
    filing_jurisdiction: str
    current_status: ReturnStatus
    priority: Priority
    assigned_preparer_id: UUID | None
    assigned_reviewer_id: UUID | None
    filing_deadline: date | None
    progress_percentage: int
    blocking_reason: str | None
    next_action: str | None
    created_at: datetime
    updated_at: datetime


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    firm_id: UUID
    client_id: UUID | None
    return_id: UUID | None
    document_id: UUID | None
    recommendation_id: UUID | None
    title: str
    description: str | None
    task_type: str
    status: TaskStatus
    priority: Priority
    created_by: UUID
    updated_by: UUID | None
    assignee_id: UUID | None
    due_at: datetime | None
    completed_at: datetime | None
    is_blocking: bool
    blocking_reason: str | None
    created_at: datetime
    updated_at: datetime


class TaskCreate(BaseModel):
    firm_id: UUID
    title: str = Field(min_length=1, max_length=240)
    description: str | None = Field(default=None, max_length=4000)
    task_type: str = Field(default="general", min_length=1, max_length=48)
    priority: Priority = Priority.NORMAL
    created_by: UUID
    assignee_id: UUID | None = None
    client_id: UUID | None = None
    return_id: UUID | None = None
    document_id: UUID | None = None
    recommendation_id: UUID | None = None
    due_at: datetime | None = None
    is_blocking: bool = False
    blocking_reason: str | None = Field(default=None, max_length=2000)

    @model_validator(mode="after")
    def validate_blocking_reason(self) -> "TaskCreate":
        if self.is_blocking and not self.blocking_reason:
            raise ValueError("blocking_reason is required when is_blocking is true.")
        return self


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=240)
    description: str | None = Field(default=None, max_length=4000)
    status: TaskStatus | None = None
    priority: Priority | None = None
    assignee_id: UUID | None = None
    due_at: datetime | None = None
    updated_by: UUID
    is_blocking: bool | None = None
    blocking_reason: str | None = Field(default=None, max_length=2000)


class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    firm_id: UUID
    recipient_id: UUID
    event_type: str
    title: str
    body: str | None
    entity_type: str | None
    entity_id: UUID | None
    channel: str
    read_at: datetime | None
    delivered_at: datetime | None
    created_at: datetime


class MarkAllNotificationsRead(BaseModel):
    firm_id: UUID
    recipient_id: UUID
    event_type: str | None = Field(default=None, max_length=64)


class BulkUpdateResult(BaseModel):
    updated: int = Field(ge=0)


class AIProcessingRunResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    firm_id: UUID
    return_id: UUID | None
    document_id: UUID | None
    document_version_id: UUID | None
    processing_type: str
    provider_name: str | None
    model_name: str | None
    model_version: str | None
    pipeline_version: str
    state: AIRunState
    started_at: datetime | None
    completed_at: datetime | None
    error_code: str | None
    error_details: dict[str, object] | None
    created_at: datetime


class AIProcessingRunCreate(BaseModel):
    firm_id: UUID
    return_id: UUID | None = None
    document_id: UUID | None = None
    document_version_id: UUID | None = None
    processing_type: str = Field(min_length=1, max_length=48)
    pipeline_version: str = Field(min_length=1, max_length=100)
    provider_name: str | None = Field(default=None, max_length=100)
    model_name: str | None = Field(default=None, max_length=100)
    model_version: str | None = Field(default=None, max_length=100)
    input_metadata: dict[str, object] = Field(default_factory=dict)

    @model_validator(mode="after")
    def validate_context(self) -> "AIProcessingRunCreate":
        if not any((self.return_id, self.document_id, self.document_version_id)):
            raise ValueError("At least one processing context identifier is required.")
        return self


class AIProcessingRunUpdate(BaseModel):
    state: AIRunState
    output_metadata: dict[str, object] | None = None
    error_code: str | None = Field(default=None, max_length=80)
    error_details: dict[str, object] | None = None

    @model_validator(mode="after")
    def validate_error(self) -> "AIProcessingRunUpdate":
        if self.state == AIRunState.FAILED and not self.error_code:
            raise ValueError("error_code is required when a run fails.")
        return self


class RecommendationSummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    firm_id: UUID
    processing_run_id: UUID
    return_id: UUID
    document_id: UUID | None
    category: str
    title: str
    summary: str
    confidence_score: Decimal | None
    risk_level: RiskLevel
    status: RecommendationStatus
    suggested_action: str | None
    potential_tax_impact: Decimal | None
    impact_currency: str | None
    created_at: datetime


class StatusCount(BaseModel):
    status: str
    count: int = Field(ge=0)


class ConfidenceBucket(BaseModel):
    label: str
    minimum: Decimal
    maximum: Decimal
    count: int = Field(ge=0)


class StatisticsOverview(BaseModel):
    clients: int
    documents: int
    tax_returns: int
    open_tasks: int
    unread_notifications: int
    pending_recommendations: int
    running_ai_jobs: int


class ReturnStatistics(BaseModel):
    total: int
    average_progress: float
    by_status: list[StatusCount]
    by_tax_year: list[StatusCount]


class AIConfidenceStatistics(BaseModel):
    total: int
    average_confidence: float | None
    buckets: list[ConfidenceBucket]


class DashboardResponse(BaseModel):
    overview: StatisticsOverview
    return_statuses: list[StatusCount]
    confidence_distribution: list[ConfidenceBucket]
    upcoming_tasks: list[TaskResponse]
    recent_notifications: list[NotificationResponse]
