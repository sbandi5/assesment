from fastapi import APIRouter

from app.api.v1.document_review import router as document_review_router
from app.api.v1.enterprise import router as enterprise_router
from app.api.v1.system import router as system_router

router = APIRouter(
    responses={
        422: {"description": "Request validation failed."},
        500: {"description": "Unexpected server error."},
    }
)
router.include_router(system_router, tags=["System"])
router.include_router(document_review_router, tags=["Document Review"])
router.include_router(enterprise_router, tags=["Enterprise Demo"])
