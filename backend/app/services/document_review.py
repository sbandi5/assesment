from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from app.core.exceptions import ConflictError, NotFoundError
from app.models.ai import AIRecommendation, AIReviewAction
from app.models.enums import AIReviewActionType, RecommendationStatus
from app.repositories.document_review import DocumentReviewRepository, PaginatedDocuments
from app.schemas.document_review import (
    DocumentListFilters,
    RecommendationDecision,
    RecommendationUpdate,
)
from app.services.base import BaseService


class DocumentReviewService(BaseService[DocumentReviewRepository]):
    async def list_documents(self, filters: DocumentListFilters) -> PaginatedDocuments:
        return await self.repository.list_documents(filters)

    async def get_document(self, document_id: UUID) -> Any:
        document = await self.repository.get_document(document_id)
        if document is None:
            raise NotFoundError("Document not found.", details={"document_id": str(document_id)})
        return document

    async def get_document_pages(self, document_id: UUID) -> list[Any]:
        pages = await self.repository.get_document_pages(document_id)
        if pages is None:
            raise NotFoundError("Document not found.", details={"document_id": str(document_id)})
        return pages

    async def get_document_recommendations(self, document_id: UUID) -> list[AIRecommendation]:
        recommendations = await self.repository.get_document_recommendations(document_id)
        if recommendations is None:
            raise NotFoundError("Document not found.", details={"document_id": str(document_id)})
        return recommendations

    async def update_recommendation(
        self, recommendation_id: UUID, payload: RecommendationUpdate
    ) -> AIRecommendation:
        recommendation = await self._get_recommendation(recommendation_id)
        previous_status = recommendation.status
        previous_state = self._snapshot(recommendation)
        for field, value in payload.model_dump(
            exclude={"reviewer_id", "reviewer_note"}, exclude_none=True
        ).items():
            setattr(recommendation, field, value)
        recommendation.status = RecommendationStatus.EDITED
        recommendation.review_actions.append(
            AIReviewAction(
                firm_id=recommendation.firm_id,
                reviewer_id=payload.reviewer_id,
                action=AIReviewActionType.EDITED,
                previous_status=previous_status,
                new_status=RecommendationStatus.EDITED,
                previous_state=previous_state,
                new_state=self._snapshot(recommendation),
                reviewer_note=payload.reviewer_note,
            )
        )
        await self.repository.save_recommendation(recommendation)
        await self.repository.commit()
        return await self._get_recommendation(recommendation_id)

    async def accept_recommendation(
        self, recommendation_id: UUID, payload: RecommendationDecision
    ) -> AIRecommendation:
        return await self._decide(
            recommendation_id,
            payload,
            action=AIReviewActionType.ACCEPTED,
            status=RecommendationStatus.ACCEPTED,
        )

    async def reject_recommendation(
        self, recommendation_id: UUID, payload: RecommendationDecision
    ) -> AIRecommendation:
        return await self._decide(
            recommendation_id,
            payload,
            action=AIReviewActionType.REJECTED,
            status=RecommendationStatus.REJECTED,
        )

    async def _decide(
        self,
        recommendation_id: UUID,
        payload: RecommendationDecision,
        *,
        action: AIReviewActionType,
        status: RecommendationStatus,
    ) -> AIRecommendation:
        recommendation = await self._get_recommendation(recommendation_id)
        if recommendation.status in {
            RecommendationStatus.ACCEPTED,
            RecommendationStatus.REJECTED,
            RecommendationStatus.SUPERSEDED,
        }:
            raise ConflictError(
                "Recommendation has already reached a terminal state.",
                details={
                    "recommendation_id": str(recommendation_id),
                    "status": recommendation.status.value,
                },
            )
        previous_status = recommendation.status
        previous_state = self._snapshot(recommendation)
        recommendation.status = status
        recommendation.review_actions.append(
            AIReviewAction(
                firm_id=recommendation.firm_id,
                reviewer_id=payload.reviewer_id,
                action=action,
                previous_status=previous_status,
                new_status=status,
                previous_state=previous_state,
                new_state=self._snapshot(recommendation),
                reviewer_note=payload.reviewer_note,
                created_at=datetime.now(UTC),
            )
        )
        await self.repository.save_recommendation(recommendation)
        await self.repository.commit()
        return await self._get_recommendation(recommendation_id)

    async def _get_recommendation(self, recommendation_id: UUID) -> AIRecommendation:
        recommendation = await self.repository.get_recommendation(recommendation_id)
        if recommendation is None:
            raise NotFoundError(
                "Recommendation not found.",
                details={"recommendation_id": str(recommendation_id)},
            )
        return recommendation

    @staticmethod
    def _snapshot(recommendation: AIRecommendation) -> dict[str, object]:
        return {
            "title": recommendation.title,
            "summary": recommendation.summary,
            "detailed_explanation": recommendation.detailed_explanation,
            "suggested_action": recommendation.suggested_action,
            "risk_level": recommendation.risk_level.value,
            "status": recommendation.status.value,
        }
