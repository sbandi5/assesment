from typing import Any

from fastapi import status


class AppException(Exception):
    def __init__(
        self,
        message: str,
        *,
        status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR,
        code: str = "internal_error",
        details: Any = None,
    ) -> None:
        self.message = message
        self.status_code = status_code
        self.code = code
        self.details = details
        super().__init__(message)


class NotFoundError(AppException):
    def __init__(
        self, message: str = "The requested resource was not found.", details: Any = None
    ) -> None:
        super().__init__(
            message, status_code=status.HTTP_404_NOT_FOUND, code="not_found", details=details
        )


class ConflictError(AppException):
    def __init__(
        self, message: str = "The request conflicts with existing state.", details: Any = None
    ) -> None:
        super().__init__(
            message, status_code=status.HTTP_409_CONFLICT, code="conflict", details=details
        )


class UnauthorizedError(AppException):
    def __init__(self, message: str = "Authentication is required.", details: Any = None) -> None:
        super().__init__(
            message, status_code=status.HTTP_401_UNAUTHORIZED, code="unauthorized", details=details
        )


class ValidationError(AppException):
    def __init__(self, message: str = "The request is invalid.", details: Any = None) -> None:
        super().__init__(
            message,
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            code="validation_error",
            details=details,
        )


class InternalError(AppException):
    def __init__(self, message: str = "An unexpected error occurred.", details: Any = None) -> None:
        super().__init__(
            message,
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            code="internal_error",
            details=details,
        )
