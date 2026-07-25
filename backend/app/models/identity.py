from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import Boolean, DateTime, ForeignKey, String, UniqueConstraint, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, SoftDeleteMixin, TenantMixin, TimestampMixin, UUIDMixin
from app.database.types import CITextType, JSONBType, enum_type
from app.models.enums import FirmStatus, RoleCode, UserStatus

if TYPE_CHECKING:
    from app.models.client import Client


class Firm(UUIDMixin, TimestampMixin, Base):
    __tablename__ = "firms"

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(CITextType, unique=True, nullable=False)
    status: Mapped[FirmStatus] = mapped_column(
        enum_type(FirmStatus, name="firm_status"), default=FirmStatus.ACTIVE, nullable=False
    )
    timezone: Mapped[str] = mapped_column(String(64), default="UTC", nullable=False)
    settings: Mapped[dict[str, object]] = mapped_column(JSONBType, default=dict, nullable=False)

    users: Mapped[list["User"]] = relationship(
        back_populates="firm", foreign_keys="User.firm_id", lazy="selectin"
    )
    roles: Mapped[list["Role"]] = relationship(back_populates="firm", lazy="selectin")


class User(UUIDMixin, TenantMixin, TimestampMixin, SoftDeleteMixin, Base):
    __tablename__ = "users"
    __table_args__ = (UniqueConstraint("firm_id", "id", name="uq_users_firm_id_id"),)

    client_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("clients.id", ondelete="SET NULL"), nullable=True, index=True
    )
    email: Mapped[str] = mapped_column(CITextType, nullable=False)
    display_name: Mapped[str] = mapped_column(String(200), nullable=False)
    status: Mapped[UserStatus] = mapped_column(
        enum_type(UserStatus, name="user_status"), default=UserStatus.INVITED, nullable=False
    )
    locale: Mapped[str] = mapped_column(String(16), default="en-US", nullable=False)
    last_seen_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    firm: Mapped[Firm] = relationship(
        back_populates="users", foreign_keys="User.firm_id", lazy="selectin"
    )
    client: Mapped["Client | None"] = relationship(
        back_populates="users", foreign_keys=[client_id], lazy="selectin"
    )
    role_memberships: Mapped[list["UserRole"]] = relationship(
        back_populates="user", foreign_keys="UserRole.user_id", lazy="selectin"
    )


class Role(UUIDMixin, TenantMixin, Base):
    __tablename__ = "roles"
    __table_args__ = (
        UniqueConstraint("firm_id", "code", name="uq_roles_firm_id_code"),
        UniqueConstraint("firm_id", "id", name="uq_roles_firm_id_id"),
    )

    code: Mapped[RoleCode] = mapped_column(enum_type(RoleCode, name="role_code"), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str | None] = mapped_column(nullable=True)
    is_system: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    firm: Mapped[Firm] = relationship(back_populates="roles", lazy="selectin")
    user_memberships: Mapped[list["UserRole"]] = relationship(
        back_populates="role", lazy="selectin"
    )


class UserRole(UUIDMixin, TenantMixin, Base):
    __tablename__ = "user_roles"
    __table_args__ = (
        UniqueConstraint("firm_id", "user_id", "role_id", name="uq_user_roles_membership"),
    )

    user_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    role_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("roles.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    assigned_by: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    user: Mapped[User] = relationship(
        back_populates="role_memberships", foreign_keys=[user_id], lazy="selectin"
    )
    role: Mapped[Role] = relationship(back_populates="user_memberships", lazy="selectin")
