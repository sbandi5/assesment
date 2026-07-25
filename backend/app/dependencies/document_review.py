from typing import Annotated

from fastapi import Depends

from app.dependencies.database import DatabaseSession
from app.repositories.document_review import DocumentReviewRepository
from app.services.document_review import DocumentReviewService


def get_document_review_service(session: DatabaseSession) -> DocumentReviewService:
    repository = DocumentReviewRepository(session)
    return DocumentReviewService(repository)


DocumentReviewServiceDependency = Annotated[
    DocumentReviewService, Depends(get_document_review_service)
]
