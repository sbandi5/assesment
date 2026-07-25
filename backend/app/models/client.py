from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    ForeignKey,
    Index,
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
from app.database.types import CITextType, JSONBType, enum_type
from app.models.enums import ClientStatus, ClientType

if TYPE_CHECKING:
    from app.models.identity import User
    from app.models.tax_return import TaxReturn


class Client(UUIDMixin, TenantMixin, TimestampMixin, AuditMixin, SoftDeleteMixin, Base):
    __tablename__ = "clients"
    __table_args__ = (
        UniqueConstraint("firm_id", "id", name="uq_clients_firm_id_id"),
        Index(
            "uq_clients_active_code",
            "firm_id",
            "client_code",
            unique=True,
            postgresql_where=text("deleted_at IS NULL"),
        ),
        Index("ix_clients_firm_status_active", "firm_id", "status"),
    )

    client_code: Mapped[str] = mapped_column(String(50), nullable=False)
    client_type: Mapped[ClientType] = mapped_column(
        enum_type(ClientType, name="client_type"), nullable=False
    )
    display_name: Mapped[str] = mapped_column(String(240), nullable=False)
    legal_name: Mapped[str | None] = mapped_column(String(240), nullable=True)
    status: Mapped[ClientStatus] = mapped_column(
        enum_type(ClientStatus, name="client_status"),
        default=ClientStatus.ACTIVE,
        nullable=False,
    )
    metadata_: Mapped[dict[str, object]] = mapped_column(
        "metadata", JSONBType, default=dict, nullable=False
    )

    contacts: Mapped[list["ClientContact"]] = relationship(back_populates="client", lazy="selectin")
    users: Mapped[list["User"]] = relationship(
        back_populates="client", foreign_keys="User.client_id", lazy="selectin"
    )
    tax_returns: Mapped[list["TaxReturn"]] = relationship(back_populates="client", lazy="selectin")


class ClientContact(UUIDMixin, TenantMixin, TimestampMixin, SoftDeleteMixin, Base):
    __tablename__ = "client_contacts"
    __table_args__ = (
        CheckConstraint("email IS NOT NULL OR phone IS NOT NULL", name="contact_method_required"),
        Index(
            "uq_client_contacts_one_primary",
            "firm_id",
            "client_id",
            unique=True,
            postgresql_where=text("is_primary AND deleted_at IS NULL"),
        ),
    )

    client_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("clients.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    email: Mapped[str | None] = mapped_column(CITextType, nullable=True)
    phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    relationship_label: Mapped[str | None] = mapped_column(
        "relationship", String(80), nullable=True
    )
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    preferred_channel: Mapped[str | None] = mapped_column(String(24), nullable=True)

    client: Mapped[Client] = relationship(back_populates="contacts", lazy="selectin")
