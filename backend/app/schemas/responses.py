from typing import Any, Generic, TypeVar

from pydantic import BaseModel, Field

DataT = TypeVar("DataT")


class ErrorDetail(BaseModel):
    code: str
    message: str
    details: Any = None


class ResponseMetadata(BaseModel):
    request_id: str | None = None
    api_version: str = "v1"
    pagination: dict[str, Any] | None = None


class APIResponse(BaseModel, Generic[DataT]):
    success: bool
    message: str
    data: DataT | None = None
    metadata: ResponseMetadata = Field(default_factory=ResponseMetadata)
    errors: list[ErrorDetail] = Field(default_factory=list)


def success_response(
    *,
    message: str,
    data: DataT,
    request_id: str | None = None,
    metadata: ResponseMetadata | None = None,
) -> APIResponse[DataT]:
    resolved_metadata = metadata or ResponseMetadata()
    if request_id:
        resolved_metadata.request_id = request_id
    return APIResponse(
        success=True, message=message, data=data, metadata=resolved_metadata, errors=[]
    )


def error_response(
    *,
    message: str,
    errors: list[ErrorDetail],
    request_id: str | None = None,
) -> APIResponse[None]:
    return APIResponse(
        success=False,
        message=message,
        data=None,
        metadata=ResponseMetadata(request_id=request_id),
        errors=errors,
    )
