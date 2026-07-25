from decimal import Decimal
from unittest.mock import AsyncMock
from uuid import uuid4

import pytest

from app.core.exceptions import ConflictError, NotFoundError
from app.models.ai import AIRecommendation
from app.models.enums import RecommendationStatus, RiskLevel
from app.repositories.document_review import DocumentReviewRepository, PaginatedDocuments
from app.schemas.document_review import (
    DocumentListFilters,
    RecommendationDecision,
    RecommendationUpdate,
)
from app.services.document_review import DocumentReviewService


@pytest.fixture
def repository() -> AsyncMock:
    return AsyncMock(spec=DocumentReviewRepository)


@pytest.fixture
def service(repository: AsyncMock) -> DocumentReviewService:
    return DocumentReviewService(repository)


def recommendation(
    status: RecommendationStatus = RecommendationStatus.PENDING_REVIEW,
) -> AIRecommendation:
    item = AIRecommendation(
        id=uuid4(),
        firm_id=uuid4(),
        processing_run_id=uuid4(),
        return_id=uuid4(),
        category="income",
        title="Review reported wages",
        summary="The reported wage amount differs from the extracted value.",
        confidence_score=Decimal("0.9100"),
        risk_level=RiskLevel.MEDIUM,
        status=status,
    )
    item.review_actions = []
    item.evidence = []
    return item


async def test_list_documents_delegates_filters(
    service: DocumentReviewService, repository: AsyncMock
) -> None:
    filters = DocumentListFilters(page=2, page_size=10, tax_year=2025)
    expected = PaginatedDocuments(items=[], total=0)
    repository.list_documents.return_value = expected

    result = await service.list_documents(filters)

    assert result is expected
    repository.list_documents.assert_awaited_once_with(filters)


async def test_missing_document_raises_not_found(
    service: DocumentReviewService, repository: AsyncMock
) -> None:
    document_id = uuid4()
    repository.get_document.return_value = None

    with pytest.raises(NotFoundError) as exc_info:
        await service.get_document(document_id)

    assert exc_info.value.details == {"document_id": str(document_id)}


async def test_accept_records_review_action_and_commits(
    service: DocumentReviewService, repository: AsyncMock
) -> None:
    item = recommendation()
    repository.get_recommendation.return_value = item
    reviewer_id = uuid4()

    result = await service.accept_recommendation(
        item.id,
        RecommendationDecision(reviewer_id=reviewer_id, reviewer_note="Confirmed against source."),
    )

    assert result.status is RecommendationStatus.ACCEPTED
    assert len(result.review_actions) == 1
    action = result.review_actions[0]
    assert action.reviewer_id == reviewer_id
    assert action.previous_status is RecommendationStatus.PENDING_REVIEW
    assert action.new_status is RecommendationStatus.ACCEPTED
    repository.save_recommendation.assert_awaited_once_with(item)
    repository.commit.assert_awaited_once()


async def test_terminal_recommendation_cannot_be_rejected_again(
    service: DocumentReviewService, repository: AsyncMock
) -> None:
    item = recommendation(RecommendationStatus.ACCEPTED)
    repository.get_recommendation.return_value = item

    with pytest.raises(ConflictError):
        await service.reject_recommendation(
            item.id,
            RecommendationDecision(reviewer_id=uuid4()),
        )

    repository.commit.assert_not_awaited()


async def test_edit_updates_allowed_fields_and_audits(
    service: DocumentReviewService, repository: AsyncMock
) -> None:
    item = recommendation()
    repository.get_recommendation.return_value = item

    result = await service.update_recommendation(
        item.id,
        RecommendationUpdate(
            reviewer_id=uuid4(),
            suggested_action="Use the verified amount from box 1.",
            risk_level=RiskLevel.LOW,
        ),
    )

    assert result.suggested_action == "Use the verified amount from box 1."
    assert result.risk_level is RiskLevel.LOW
    assert result.status is RecommendationStatus.EDITED
    assert result.review_actions[0].new_status is RecommendationStatus.EDITED
