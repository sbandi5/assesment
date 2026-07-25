from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import Boolean, CheckConstraint, DateTime, ForeignKey, Index, String, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, SoftDeleteMixin, TenantMixin, TimestampMixin, UUIDMixin
from app.database.types import JSONBType, enum_type
from app.models.enums import Priority, TaskStatus

if TYPE_CHECKING:
    from app.models.ai import AIRecommendation
    from app.models.document import Document
    from app.models.tax_return import TaxReturn


class Task(UUIDMixin, TenantMixin, TimestampMixin, SoftDeleteMixin, Base):
    __tablename__ = "tasks"
    __table_args__ = (
        CheckConstraint("parent_task_id IS NULL OR parent_task_id <> id", name="not_self_parent"),
        CheckConstraint(
            "(status = 'completed') = (completed_at IS NOT NULL)", name="completion_paired"
        ),
        CheckConstraint(
            "NOT is_blocking OR blocking_reason IS NOT NULL", name="blocking_reason_required"
        ),
        Index("ix_tasks_assignee_status_due", "firm_id", "assignee_id", "status", "due_at"),
        Index("ix_tasks_status_priority_due", "firm_id", "status", "priority", "due_at"),
    )

    client_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("clients.id"), nullable=True)
    return_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("tax_returns.id"), nullable=True
    )
    document_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("documents.id"), nullable=True
    )
    recommendation_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("ai_recommendations.id"), nullable=True
    )
    parent_task_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("tasks.id"), nullable=True)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    description: Mapped[str | None]
    task_type: Mapped[str] = mapped_column(String(48), default="general", nullable=False)
    status: Mapped[TaskStatus] = mapped_column(
        enum_type(TaskStatus, name="task_status"), default=TaskStatus.OPEN
    )
    priority: Mapped[Priority] = mapped_column(
        enum_type(Priority, name="task_priority"), default=Priority.NORMAL
    )
    created_by: Mapped[UUID] = mapped_column(Uuid, ForeignKey("users.id"), nullable=False)
    updated_by: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("users.id"), nullable=True)
    assignee_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("users.id"), nullable=True)
    due_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    is_blocking: Mapped[bool] = mapped_column(Boolean, default=False)
    blocking_reason: Mapped[str | None]
    metadata_: Mapped[dict[str, object]] = mapped_column("metadata", JSONBType, default=dict)

    document: Mapped["Document | None"] = relationship(back_populates="tasks", lazy="selectin")
    tax_return: Mapped["TaxReturn | None"] = relationship(back_populates="tasks", lazy="selectin")
    recommendation: Mapped["AIRecommendation | None"] = relationship(
        back_populates="tasks", lazy="selectin"
    )
    parent: Mapped["Task | None"] = relationship(
        remote_side="Task.id", back_populates="children", lazy="selectin"
    )
    children: Mapped[list["Task"]] = relationship(back_populates="parent", lazy="selectin")
    comments: Mapped[list["TaskComment"]] = relationship(
        back_populates="task", cascade="all, delete-orphan", lazy="selectin"
    )


class TaskComment(UUIDMixin, TenantMixin, Base):
    __tablename__ = "task_comments"
    __table_args__ = (
        CheckConstraint("length(trim(body)) > 0", name="body_nonblank"),
        Index("ix_task_comments_task_created", "firm_id", "task_id", "created_at"),
    )
    task_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("tasks.id", ondelete="CASCADE"))
    author_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("users.id"))
    body: Mapped[str]
    is_internal: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    edited_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    task: Mapped[Task] = relationship(back_populates="comments", lazy="selectin")
