from dataclasses import dataclass
from uuid import UUID

from sqlalchemy import ColumnElement, func, select
from sqlalchemy.orm import selectinload

from app.models.ai import AIRecommendation
from app.models.document import Document, DocumentPage, DocumentVersion
from app.repositories.base import BaseRepository
from app.schemas.document_review import DocumentListFilters


@dataclass(frozen=True)
class PaginatedDocuments:
    items: list[Document]
    total: int


class DocumentReviewRepository(BaseRepository[Document]):
    async def list_documents(self, filters: DocumentListFilters) -> PaginatedDocuments:
        predicates: list[ColumnElement[bool]] = [Document.deleted_at.is_(None)]
        if filters.search:
            predicates.append(Document.display_name.ilike(f"%{filters.search.strip()}%"))
        if filters.document_type:
            predicates.append(Document.document_type == filters.document_type)
        if filters.processing_status:
            predicates.append(Document.processing_status == filters.processing_status)
        if filters.review_status:
            predicates.append(Document.review_status == filters.review_status)
        if filters.tax_year:
            predicates.append(Document.tax_year == filters.tax_year)
        if filters.client_id:
            predicates.append(Document.client_id == filters.client_id)

        total = await self.session.scalar(
            select(func.count()).select_from(Document).where(*predicates)
        )
        statement = (
            select(Document)
            .where(*predicates)
            .options(selectinload(Document.current_version))
            .order_by(Document.created_at.desc(), Document.id)
            .offset((filters.page - 1) * filters.page_size)
            .limit(filters.page_size)
        )
        documents = list((await self.session.scalars(statement)).unique().all())
        return PaginatedDocuments(items=documents, total=total or 0)

    async def get_document(self, document_id: UUID) -> Document | None:
        statement = (
            select(Document)
            .where(Document.id == document_id, Document.deleted_at.is_(None))
            .options(
                selectinload(Document.current_version),
                selectinload(Document.versions).selectinload(DocumentVersion.pages),
            )
        )
        return (await self.session.scalars(statement)).unique().one_or_none()

    async def get_document_pages(self, document_id: UUID) -> list[DocumentPage] | None:
        document = await self.get_document(document_id)
        if document is None:
            return None
        version = document.current_version
        if version is None and document.versions:
            version = max(document.versions, key=lambda item: item.version_number)
        return list(version.pages) if version else []

    async def get_document_recommendations(
        self, document_id: UUID
    ) -> list[AIRecommendation] | None:
        exists = await self.session.scalar(
            select(Document.id).where(
                Document.id == document_id,
                Document.deleted_at.is_(None),
            )
        )
        if exists is None:
            return None
        statement = (
            select(AIRecommendation)
            .where(AIRecommendation.document_id == document_id)
            .options(
                selectinload(AIRecommendation.extracted_field),
                selectinload(AIRecommendation.evidence),
                selectinload(AIRecommendation.review_actions),
            )
            .order_by(AIRecommendation.created_at.desc(), AIRecommendation.id)
        )
        return list((await self.session.scalars(statement)).unique().all())

    async def get_recommendation(self, recommendation_id: UUID) -> AIRecommendation | None:
        statement = (
            select(AIRecommendation)
            .where(AIRecommendation.id == recommendation_id)
            .options(
                selectinload(AIRecommendation.extracted_field),
                selectinload(AIRecommendation.evidence),
                selectinload(AIRecommendation.review_actions),
            )
        )
        return (await self.session.scalars(statement)).unique().one_or_none()

    async def save_recommendation(self, recommendation: AIRecommendation) -> AIRecommendation:
        self.session.add(recommendation)
        await self.session.flush()
        return recommendation

    async def commit(self) -> None:
        await self.session.commit()

    async def rollback(self) -> None:
        await self.session.rollback()
