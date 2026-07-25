from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    SmallInteger,
    String,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, SoftDeleteMixin, TenantMixin, TimestampMixin, UUIDMixin
from app.database.types import JSONBType, enum_type
from app.models.enums import (
    DocumentProcessingStatus,
    DocumentReviewStatus,
    DocumentType,
    UploadSource,
)

if TYPE_CHECKING:
    from app.models.ai import AIProcessingRun, AIRecommendation
    from app.models.client import Client
    from app.models.tax_return import TaxReturn
    from app.models.workflow import Task


class Document(UUIDMixin, TenantMixin, TimestampMixin, SoftDeleteMixin, Base):
    __tablename__ = "documents"
    __table_args__ = (
        CheckConstraint(
            "tax_year IS NULL OR tax_year BETWEEN 1900 AND 2100", name="valid_tax_year"
        ),
        CheckConstraint("page_count >= 0", name="nonnegative_page_count"),
        Index(
            "ix_documents_client_year",
            "firm_id",
            "client_id",
            "tax_year",
        ),
        Index(
            "ix_documents_type_processing",
            "firm_id",
            "document_type",
            "processing_status",
        ),
    )

    client_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("clients.id", ondelete="SET NULL"), nullable=True, index=True
    )
    primary_return_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("tax_returns.id", ondelete="SET NULL"), nullable=True, index=True
    )
    current_version_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("document_versions.id", ondelete="SET NULL"), nullable=True
    )
    display_name: Mapped[str] = mapped_column(String(255), nullable=False)
    document_type: Mapped[DocumentType] = mapped_column(
        enum_type(DocumentType, name="document_type"),
        default=DocumentType.OTHER,
        nullable=False,
    )
    tax_year: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    processing_status: Mapped[DocumentProcessingStatus] = mapped_column(
        enum_type(DocumentProcessingStatus, name="document_processing_status"),
        default=DocumentProcessingStatus.PENDING,
        nullable=False,
    )
    upload_source: Mapped[UploadSource] = mapped_column(
        enum_type(UploadSource, name="upload_source"),
        default=UploadSource.CLIENT_PORTAL,
        nullable=False,
    )
    uploaded_by: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    page_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    duplicate_of_document_id: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("documents.id", ondelete="SET NULL"), nullable=True
    )
    duplicate_metadata: Mapped[dict[str, object]] = mapped_column(
        JSONBType, default=dict, nullable=False
    )
    review_status: Mapped[DocumentReviewStatus] = mapped_column(
        enum_type(DocumentReviewStatus, name="document_review_status"),
        default=DocumentReviewStatus.UNREVIEWED,
        nullable=False,
    )
    metadata_: Mapped[dict[str, object]] = mapped_column(
        "metadata", JSONBType, default=dict, nullable=False
    )

    client: Mapped["Client | None"] = relationship(lazy="selectin")
    primary_return: Mapped["TaxReturn | None"] = relationship(
        back_populates="documents", foreign_keys=[primary_return_id], lazy="selectin"
    )
    versions: Mapped[list["DocumentVersion"]] = relationship(
        back_populates="document",
        foreign_keys="DocumentVersion.document_id",
        order_by="DocumentVersion.version_number",
        lazy="selectin",
    )
    current_version: Mapped["DocumentVersion | None"] = relationship(
        foreign_keys=[current_version_id], post_update=True, lazy="selectin"
    )
    links: Mapped[list["DocumentLink"]] = relationship(back_populates="document", lazy="selectin")
    processing_runs: Mapped[list["AIProcessingRun"]] = relationship(
        back_populates="document", lazy="selectin"
    )
    recommendations: Mapped[list["AIRecommendation"]] = relationship(
        back_populates="document", lazy="selectin"
    )
    tasks: Mapped[list["Task"]] = relationship(back_populates="document", lazy="selectin")


class DocumentVersion(UUIDMixin, TenantMixin, Base):
    __tablename__ = "document_versions"
    __table_args__ = (
        UniqueConstraint(
            "firm_id", "document_id", "version_number", name="uq_document_versions_number"
        ),
        UniqueConstraint("firm_id", "storage_key", name="uq_document_versions_storage_key"),
        CheckConstraint("version_number > 0", name="positive_version_number"),
        CheckConstraint("file_size_bytes >= 0", name="nonnegative_file_size"),
        Index("ix_document_versions_checksum", "firm_id", "checksum_sha256"),
    )

    document_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False
    )
    version_number: Mapped[int] = mapped_column(Integer, nullable=False)
    original_filename: Mapped[str] = mapped_column(String(512), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(150), nullable=False)
    file_size_bytes: Mapped[int] = mapped_column(BigInteger, nullable=False)
    storage_key: Mapped[str] = mapped_column(nullable=False)
    checksum_sha256: Mapped[str] = mapped_column(String(64), nullable=False)
    uploaded_by: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    document: Mapped[Document] = relationship(
        back_populates="versions", foreign_keys=[document_id], lazy="selectin"
    )
    pages: Mapped[list["DocumentPage"]] = relationship(
        back_populates="document_version",
        cascade="all, delete-orphan",
        order_by="DocumentPage.page_number",
        lazy="selectin",
    )


class DocumentPage(UUIDMixin, TenantMixin, Base):
    __tablename__ = "document_pages"
    __table_args__ = (
        UniqueConstraint(
            "firm_id", "document_version_id", "page_number", name="uq_document_pages_number"
        ),
        CheckConstraint("page_number > 0", name="positive_page_number"),
        CheckConstraint("width_pixels IS NULL OR width_pixels > 0", name="positive_page_width"),
        CheckConstraint("height_pixels IS NULL OR height_pixels > 0", name="positive_page_height"),
        CheckConstraint("rotation_degrees IN (0, 90, 180, 270)", name="valid_page_rotation"),
    )

    document_version_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("document_versions.id", ondelete="CASCADE"), nullable=False
    )
    page_number: Mapped[int] = mapped_column(Integer, nullable=False)
    width_pixels: Mapped[int | None] = mapped_column(Integer, nullable=True)
    height_pixels: Mapped[int | None] = mapped_column(Integer, nullable=True)
    rotation_degrees: Mapped[int] = mapped_column(SmallInteger, default=0, nullable=False)
    text_storage_key: Mapped[str | None] = mapped_column(nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    document_version: Mapped[DocumentVersion] = relationship(
        back_populates="pages", lazy="selectin"
    )


class DocumentLink(UUIDMixin, TenantMixin, Base):
    __tablename__ = "document_links"
    __table_args__ = (
        UniqueConstraint(
            "firm_id",
            "document_id",
            "entity_type",
            "entity_id",
            "link_type",
            name="uq_document_links_target",
        ),
        Index("ix_document_links_target", "firm_id", "entity_type", "entity_id"),
    )

    document_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False
    )
    entity_type: Mapped[str] = mapped_column(String(40), nullable=False)
    entity_id: Mapped[UUID] = mapped_column(Uuid, nullable=False)
    link_type: Mapped[str] = mapped_column(String(40), default="supporting", nullable=False)
    created_by: Mapped[UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    document: Mapped[Document] = relationship(back_populates="links", lazy="selectin")
