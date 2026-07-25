from uuid import uuid4

from fastapi.testclient import TestClient

from app.dependencies.document_review import get_document_review_service
from app.main import app
from app.repositories.document_review import PaginatedDocuments


class StubDocumentReviewService:
    async def list_documents(self, _: object) -> PaginatedDocuments:
        return PaginatedDocuments(items=[], total=0)


def test_document_review_routes_are_in_openapi(client: TestClient) -> None:
    paths = client.get("/openapi.json").json()["paths"]

    assert "/api/v1/documents" in paths
    assert "/api/v1/documents/{document_id}" in paths
    assert "/api/v1/documents/{document_id}/pages" in paths
    assert "/api/v1/documents/{document_id}/recommendations" in paths
    assert "/api/v1/recommendations/{recommendation_id}" in paths
    assert "/api/v1/recommendations/{recommendation_id}/accept" in paths
    assert "/api/v1/recommendations/{recommendation_id}/reject" in paths


def test_document_list_returns_pagination_envelope(client: TestClient) -> None:
    app.dependency_overrides[get_document_review_service] = StubDocumentReviewService
    try:
        response = client.get("/api/v1/documents?page=2&page_size=10")
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert body["data"] == []
    assert body["metadata"]["pagination"] == {
        "page": 2,
        "page_size": 10,
        "total": 0,
        "total_pages": 0,
    }


def test_document_filters_are_validated_before_database_access(client: TestClient) -> None:
    response = client.get(f"/api/v1/documents?page=0&client_id={uuid4()}")

    assert response.status_code == 422
    assert response.json()["errors"][0]["code"] == "validation_error"
