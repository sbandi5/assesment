from datetime import datetime
from uuid import UUID

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    String,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, SoftDeleteMixin, TenantMixin, TimestampMixin, UUIDMixin
from app.database.types import JSONBType, enum_type
from app.models.enums import ConversationStatus, MessageType, MessageVisibility


class Conversation(UUIDMixin, TenantMixin, TimestampMixin, SoftDeleteMixin, Base):
    __tablename__ = "conversations"
    client_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("clients.id"))
    return_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("tax_returns.id"))
    document_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("documents.id"))
    task_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("tasks.id"))
    subject: Mapped[str] = mapped_column(String(240))
    status: Mapped[ConversationStatus] = mapped_column(
        enum_type(ConversationStatus, name="conversation_status"), default=ConversationStatus.OPEN
    )
    created_by: Mapped[UUID] = mapped_column(Uuid, ForeignKey("users.id"))
    participants: Mapped[list["ConversationParticipant"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan", lazy="selectin"
    )
    messages: Mapped[list["Message"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan", lazy="selectin"
    )


class ConversationParticipant(UUIDMixin, TenantMixin, Base):
    __tablename__ = "conversation_participants"
    __table_args__ = (
        UniqueConstraint(
            "firm_id", "conversation_id", "user_id", name="uq_conversation_participant"
        ),
        CheckConstraint(
            "left_at IS NULL OR left_at >= joined_at", name="valid_participation_dates"
        ),
    )
    conversation_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("conversations.id", ondelete="CASCADE")
    )
    user_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("users.id"))
    participant_role: Mapped[str] = mapped_column(String(32))
    joined_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    left_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    last_read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    conversation: Mapped[Conversation] = relationship(
        back_populates="participants", lazy="selectin"
    )


class Message(UUIDMixin, TenantMixin, SoftDeleteMixin, Base):
    __tablename__ = "messages"
    __table_args__ = (
        CheckConstraint("length(trim(body)) > 0", name="body_nonblank"),
        Index("ix_messages_conversation_created", "firm_id", "conversation_id", "created_at"),
    )
    conversation_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("conversations.id", ondelete="CASCADE")
    )
    author_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("users.id"))
    reply_to_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("messages.id"))
    body: Mapped[str]
    message_type: Mapped[MessageType] = mapped_column(
        enum_type(MessageType, name="message_type"), default=MessageType.TEXT
    )
    visibility: Mapped[MessageVisibility] = mapped_column(
        enum_type(MessageVisibility, name="message_visibility"),
        default=MessageVisibility.CLIENT_VISIBLE,
    )
    mentions: Mapped[list[object]] = mapped_column(JSONBType, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    edited_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    conversation: Mapped[Conversation] = relationship(back_populates="messages", lazy="selectin")
    reply_to: Mapped["Message | None"] = relationship(remote_side="Message.id", lazy="selectin")
    attachments: Mapped[list["MessageAttachment"]] = relationship(
        back_populates="message", cascade="all, delete-orphan", lazy="selectin"
    )


class MessageAttachment(UUIDMixin, TenantMixin, Base):
    __tablename__ = "message_attachments"
    __table_args__ = (
        UniqueConstraint(
            "firm_id", "message_id", "document_version_id", name="uq_message_attachment"
        ),
    )
    message_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("messages.id", ondelete="CASCADE"))
    document_version_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("document_versions.id"))
    created_by: Mapped[UUID] = mapped_column(Uuid, ForeignKey("users.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    message: Mapped[Message] = relationship(back_populates="attachments", lazy="selectin")
