from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Request, status

from app.dependencies.document_review import DocumentReviewServiceDependency
from app.schemas.document_review import (
    DocumentDetail,
    DocumentListFilters,
    DocumentPageResponse,
    DocumentSummary,
    RecommendationDecision,
    RecommendationResponse,
    RecommendationUpdate,
)
from app.schemas.responses import APIResponse, ResponseMetadata, success_response

router = APIRouter()


@router.get(
    "/documents",
    response_model=APIResponse[list[DocumentSummary]],
    summary="List documents for review",
    description=(
        "Returns a paginated document-review queue. Results can be filtered by document type, "
        "processing state, review state, tax year, client, or display-name search."
    ),
)
async def list_documents(
    request: Request,
    service: DocumentReviewServiceDependency,
    filters: Annotated[DocumentListFilters, Depends()],
) -> APIResponse[list[DocumentSummary]]:
    result = await service.list_documents(filters)
    pages = (result.total + filters.page_size - 1) // filters.page_size
    return success_response(
        message="Documents retrieved.",
        data=[DocumentSummary.model_validate(item) for item in result.items],
        request_id=request.state.request_id,
        metadata=ResponseMetadata(
            request_id=request.state.request_id,
            pagination={
                "page": filters.page,
                "page_size": filters.page_size,
                "total": result.total,
                "total_pages": pages,
            },
        ),
    )


@router.get(
    "/documents/{document_id}",
    response_model=APIResponse[DocumentDetail],
    summary="Get a document",
    responses={status.HTTP_404_NOT_FOUND: {"description": "Document not found"}},
)
async def get_document(
    document_id: UUID,
    request: Request,
    service: DocumentReviewServiceDependency,
) -> APIResponse[DocumentDetail]:
    document = await service.get_document(document_id)
    return success_response(
        message="Document retrieved.",
        data=DocumentDetail.model_validate(document),
        request_id=request.state.request_id,
    )


@router.get(
    "/documents/{document_id}/pages",
    response_model=APIResponse[list[DocumentPageResponse]],
    summary="List pages for the current document version",
    responses={status.HTTP_404_NOT_FOUND: {"description": "Document not found"}},
)
async def list_document_pages(
    document_id: UUID,
    request: Request,
    service: DocumentReviewServiceDependency,
) -> APIResponse[list[DocumentPageResponse]]:
    pages = await service.get_document_pages(document_id)
    return success_response(
        message="Document pages retrieved.",
        data=[DocumentPageResponse.model_validate(item) for item in pages],
        request_id=request.state.request_id,
    )


@router.get(
    "/documents/{document_id}/recommendations",
    response_model=APIResponse[list[RecommendationResponse]],
    summary="List AI recommendations for a document",
    responses={status.HTTP_404_NOT_FOUND: {"description": "Document not found"}},
)
async def list_document_recommendations(
    document_id: UUID,
    request: Request,
    service: DocumentReviewServiceDependency,
) -> APIResponse[list[RecommendationResponse]]:
    recommendations = await service.get_document_recommendations(document_id)
    return success_response(
        message="Document recommendations retrieved.",
        data=[RecommendationResponse.model_validate(item) for item in recommendations],
        request_id=request.state.request_id,
    )


@router.patch(
    "/recommendations/{recommendation_id}",
    response_model=APIResponse[RecommendationResponse],
    summary="Edit a recommendation",
    description=(
        "Applies reviewer edits and records an immutable review action. Authentication is out of "
        "scope, so reviewer_id is explicitly required in the request body."
    ),
    responses={status.HTTP_404_NOT_FOUND: {"description": "Recommendation not found"}},
)
async def update_recommendation(
    recommendation_id: UUID,
    payload: RecommendationUpdate,
    request: Request,
    service: DocumentReviewServiceDependency,
) -> APIResponse[RecommendationResponse]:
    recommendation = await service.update_recommendation(recommendation_id, payload)
    return success_response(
        message="Recommendation updated.",
        data=RecommendationResponse.model_validate(recommendation),
        request_id=request.state.request_id,
    )


@router.post(
    "/recommendations/{recommendation_id}/accept",
    response_model=APIResponse[RecommendationResponse],
    summary="Accept a recommendation",
    responses={
        status.HTTP_404_NOT_FOUND: {"description": "Recommendation not found"},
        status.HTTP_409_CONFLICT: {"description": "Recommendation is already terminal"},
    },
)
async def accept_recommendation(
    recommendation_id: UUID,
    payload: RecommendationDecision,
    request: Request,
    service: DocumentReviewServiceDependency,
) -> APIResponse[RecommendationResponse]:
    recommendation = await service.accept_recommendation(recommendation_id, payload)
    return success_response(
        message="Recommendation accepted.",
        data=RecommendationResponse.model_validate(recommendation),
        request_id=request.state.request_id,
    )


@router.post(
    "/recommendations/{recommendation_id}/reject",
    response_model=APIResponse[RecommendationResponse],
    summary="Reject a recommendation",
    responses={
        status.HTTP_404_NOT_FOUND: {"description": "Recommendation not found"},
        status.HTTP_409_CONFLICT: {"description": "Recommendation is already terminal"},
    },
)
async def reject_recommendation(
    recommendation_id: UUID,
    payload: RecommendationDecision,
    request: Request,
    service: DocumentReviewServiceDependency,
) -> APIResponse[RecommendationResponse]:
    recommendation = await service.reject_recommendation(recommendation_id, payload)
    return success_response(
        message="Recommendation rejected.",
        data=RecommendationResponse.model_validate(recommendation),
        request_id=request.state.request_id,
    )
