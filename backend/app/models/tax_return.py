from datetime import date, datetime
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    SmallInteger,
    String,
    UniqueConstraint,
    Uuid,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import (
    AuditMixin,
    Base,
    SoftDeleteMixin,
    TenantMixin,
    TimestampMixin,
    UUIDMixin,
)
from app.database.types import JSONBType, enum_type
from app.models.enums import (
    AssignmentRole,
    Priority,
    ReturnStatus,
    ReturnType,
    WorkflowStepStatus,
)

if TYPE_CHECKING:
    from app.models.client import Client
    from app.models.document import Document
    from app.models.identity import User
    from app.models.workflow import Task


class TaxReturn(UUIDMixin, TenantMixin, TimestampMixin, AuditMixin, SoftDeleteMixin, Base):
    __tablename__ = "tax_returns"
    __table_args__ = (
        UniqueConstraint("firm_id", "id", name="uq_tax_returns_firm_id_id"),
        CheckConstraint("tax_year BETWEEN 1900 AND 2100", name="valid_tax_year"),
        CheckConstraint("amendment_sequence >= 0", name="valid_amendment_sequence"),
        CheckConstraint("progress_percentage BETWEEN 0 AND 100", name="valid_progress_percentage"),
        CheckConstraint(
            "filed_at IS NULL OR submitted_at IS NULL OR filed_at >= submitted_at",
            name="filed_after_submitted",
        ),
        CheckConstraint(
            "accepted_at IS NULL OR filed_at IS NULL OR accepted_at >= filed_at",
            name="accepted_after_filed",
        ),
        Index(
            "uq_tax_returns_active_filing",
            "firm_id",
            "client_id",
            "tax_year",
            "return_type",
            "filing_jurisdiction",
            "amendment_sequence",
            unique=True,
            postgresql_where=text("deleted_at IS NULL"),
        ),
        Index(
            "ix_tax_returns_firm_status_priority",
            "firm_id",
            "current_status",
            "priority",
        ),
        Index(
            "ix_tax_returns_preparer_status",
            "firm_id",
            "assigned_preparer_id",
            "current_status",
        ),
        Index(
            "ix_tax_returns_reviewer_status",
            "firm_id",
            "assigned_reviewer_id",
            "current_status",
        ),
    )

    client_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("clients.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    tax_year: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    return_type: Mapped[ReturnType] = mapped_column(
        enum_type(ReturnType, name="return_type"), nullable=False
    )
    filing_jurisdiction: Mapped[str] = mapped_column(String(32), default="US-FED", nullable=False)
    amendment_sequence: Mapped[int] = mapped_column(SmallInteger, default=0, nullable=False)
    current_status: Mapped[ReturnStatus] = mapped_column(
        enum_type(ReturnStatus, name="return_status"),
        default=ReturnStatus.DRAFT,
        nullable=False,
    )
    priority: Mapped[Priority] = mapped_column(
        enum_type(Priority, name="priority"), default=Priority.NORMAL, nullable=False
    )
    assigned_preparer_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    assigned_reviewer_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    filing_deadline: Mapped[date | None] = mapped_column(Date, nullable=True)
    progress_percentage: Mapped[int] = mapped_column(SmallInteger, default=0, nullable=False)
    blocking_reason: Mapped[str | None] = mapped_column(nullable=True)
    next_action: Mapped[str | None] = mapped_column(nullable=True)
    submitted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    filed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    accepted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    rejected_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    metadata_: Mapped[dict[str, object]] = mapped_column(
        "metadata", JSONBType, default=dict, nullable=False
    )

    client: Mapped["Client"] = relationship(back_populates="tax_returns", lazy="selectin")
    assigned_preparer: Mapped["User | None"] = relationship(
        foreign_keys=[assigned_preparer_id], lazy="selectin"
    )
    assigned_reviewer: Mapped["User | None"] = relationship(
        foreign_keys=[assigned_reviewer_id], lazy="selectin"
    )
    assignments: Mapped[list["ReturnAssignment"]] = relationship(
        back_populates="tax_return", lazy="selectin"
    )
    status_history: Mapped[list["ReturnStatusHistory"]] = relationship(
        back_populates="tax_return", order_by="ReturnStatusHistory.changed_at", lazy="selectin"
    )
    workflow_steps: Mapped[list["ReturnWorkflowStep"]] = relationship(
        back_populates="tax_return", order_by="ReturnWorkflowStep.step_order", lazy="selectin"
    )
    documents: Mapped[list["Document"]] = relationship(
        back_populates="primary_return",
        foreign_keys="Document.primary_return_id",
        lazy="selectin",
    )
    tasks: Mapped[list["Task"]] = relationship(back_populates="tax_return", lazy="selectin")


class ReturnAssignment(UUIDMixin, TenantMixin, Base):
    __tablename__ = "return_assignments"
    __table_args__ = (
        CheckConstraint(
            "ended_at IS NULL OR ended_at >= assigned_at", name="valid_assignment_dates"
        ),
        Index(
            "uq_return_assignments_active",
            "firm_id",
            "return_id",
            "user_id",
            "assignment_role",
            unique=True,
            postgresql_where=text("ended_at IS NULL"),
        ),
        Index(
            "ix_return_assignments_workload",
            "firm_id",
            "user_id",
            "assignment_role",
            "ended_at",
        ),
    )

    return_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("tax_returns.id", ondelete="CASCADE"), nullable=False
    )
    user_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )
    assignment_role: Mapped[AssignmentRole] = mapped_column(
        enum_type(AssignmentRole, name="assignment_role"), nullable=False
    )
    assigned_by: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    assigned_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, nullable=False
    )
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    tax_return: Mapped[TaxReturn] = relationship(back_populates="assignments", lazy="selectin")
    user: Mapped["User"] = relationship(foreign_keys=[user_id], lazy="selectin")


class ReturnStatusHistory(UUIDMixin, TenantMixin, Base):
    __tablename__ = "return_status_history"
    __table_args__ = (
        CheckConstraint("from_status IS NULL OR from_status <> to_status", name="status_changed"),
        Index(
            "ix_return_status_history_return_changed",
            "firm_id",
            "return_id",
            "changed_at",
        ),
    )

    return_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("tax_returns.id", ondelete="CASCADE"), nullable=False
    )
    from_status: Mapped[ReturnStatus | None] = mapped_column(
        enum_type(ReturnStatus, name="return_status_history_from"), nullable=True
    )
    to_status: Mapped[ReturnStatus] = mapped_column(
        enum_type(ReturnStatus, name="return_status_history_to"), nullable=False
    )
    reason: Mapped[str | None] = mapped_column(nullable=True)
    changed_by: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    changed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, nullable=False
    )
    request_id: Mapped[UUID | None] = mapped_column(Uuid, nullable=True)

    tax_return: Mapped[TaxReturn] = relationship(back_populates="status_history", lazy="selectin")


class ReturnWorkflowStep(UUIDMixin, TenantMixin, TimestampMixin, Base):
    __tablename__ = "return_workflow_steps"
    __table_args__ = (
        UniqueConstraint("firm_id", "return_id", "step_order", name="uq_workflow_step_order"),
        UniqueConstraint("firm_id", "return_id", "step_key", name="uq_workflow_step_key"),
        CheckConstraint("step_order >= 0", name="valid_step_order"),
        CheckConstraint(
            "completed_at IS NULL OR started_at IS NULL OR completed_at >= started_at",
            name="valid_workflow_dates",
        ),
        Index("ix_workflow_steps_owner_status", "firm_id", "owner_id", "status"),
    )

    return_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("tax_returns.id", ondelete="CASCADE"), nullable=False
    )
    step_key: Mapped[str] = mapped_column(String(80), nullable=False)
    step_name: Mapped[str] = mapped_column(String(160), nullable=False)
    step_order: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    status: Mapped[WorkflowStepStatus] = mapped_column(
        enum_type(WorkflowStepStatus, name="workflow_step_status"),
        default=WorkflowStepStatus.PENDING,
        nullable=False,
    )
    owner_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    blocking_reason: Mapped[str | None] = mapped_column(nullable=True)
    required_action: Mapped[str | None] = mapped_column(nullable=True)
    is_optional: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    tax_return: Mapped[TaxReturn] = relationship(back_populates="workflow_steps", lazy="selectin")
    owner: Mapped["User | None"] = relationship(foreign_keys=[owner_id], lazy="selectin")
