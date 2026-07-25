import logging

from fastapi import Request, status
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

from app.schemas.responses import ErrorDetail, error_response

logger = logging.getLogger("app.middleware.exception")


class GlobalExceptionMiddleware(BaseHTTPMiddleware):
    """Final safety net for exceptions outside FastAPI's registered handlers."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        try:
            return await call_next(request)
        except Exception:
            request_id = getattr(request.state, "request_id", None)
            logger.exception(
                "unhandled_middleware_exception",
                extra={
                    "request_id": request_id,
                    "method": request.method,
                    "path": request.url.path,
                },
            )
            body = error_response(
                message="An unexpected error occurred.",
                errors=[
                    ErrorDetail(
                        code="internal_error",
                        message="Internal server error.",
                    )
                ],
                request_id=request_id,
            )
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content=body.model_dump(mode="json"),
            )
