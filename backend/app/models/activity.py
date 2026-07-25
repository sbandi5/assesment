from datetime import datetime
from uuid import UUID

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, TenantMixin, UUIDMixin
from app.database.types import JSONBType, enum_type
from app.models.enums import NotificationChannel


class Notification(UUIDMixin, TenantMixin, Base):
    __tablename__ = "notifications"
    __table_args__ = (
        CheckConstraint("(entity_type IS NULL) = (entity_id IS NULL)", name="entity_pair"),
        Index(
            "ix_notifications_recipient_read_created",
            "firm_id",
            "recipient_id",
            "read_at",
            "created_at",
        ),
    )
    recipient_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("users.id"))
    event_type: Mapped[str] = mapped_column(String(64))
    title: Mapped[str] = mapped_column(String(240))
    body: Mapped[str | None]
    entity_type: Mapped[str | None] = mapped_column(String(40))
    entity_id: Mapped[UUID | None] = mapped_column(Uuid)
    channel: Mapped[NotificationChannel] = mapped_column(
        enum_type(NotificationChannel, name="notification_channel"),
        default=NotificationChannel.IN_APP,
    )
    idempotency_key: Mapped[str | None] = mapped_column(String(160))
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class TimelineEvent(UUIDMixin, TenantMixin, Base):
    __tablename__ = "timeline_events"
    __table_args__ = (
        Index("ix_timeline_firm_occurred", "firm_id", "occurred_at"),
        Index("ix_timeline_return_occurred", "firm_id", "return_id", "occurred_at"),
    )
    actor_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("users.id"))
    event_type: Mapped[str] = mapped_column(String(64))
    entity_type: Mapped[str] = mapped_column(String(40))
    entity_id: Mapped[UUID] = mapped_column(Uuid)
    client_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("clients.id"))
    return_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("tax_returns.id"))
    document_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("documents.id"))
    task_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("tasks.id"))
    conversation_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("conversations.id"))
    summary: Mapped[str] = mapped_column(String(320))
    event_metadata: Mapped[dict[str, object]] = mapped_column(JSONBType, default=dict)
    occurred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


class AuditLog(UUIDMixin, TenantMixin, Base):
    __tablename__ = "audit_logs"
    __table_args__ = (
        Index("ix_audit_entity_occurred", "firm_id", "entity_type", "entity_id", "occurred_at"),
    )
    actor_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("users.id"))
    action: Mapped[str] = mapped_column(String(64))
    entity_type: Mapped[str] = mapped_column(String(40))
    entity_id: Mapped[UUID] = mapped_column(Uuid)
    changed_fields: Mapped[dict[str, object]] = mapped_column(JSONBType, default=dict)
    request_id: Mapped[UUID | None] = mapped_column(Uuid)
    source: Mapped[str] = mapped_column(String(32), default="api")
    ip_hash: Mapped[str | None] = mapped_column(String(64))
    occurred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
