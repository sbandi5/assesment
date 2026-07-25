from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.middleware.exceptions import GlobalExceptionMiddleware
from app.middleware.request_context import RequestContextMiddleware


def test_global_exception_middleware_returns_standard_envelope() -> None:
    test_app = FastAPI()
    test_app.add_middleware(RequestContextMiddleware)
    test_app.add_middleware(GlobalExceptionMiddleware)

    @test_app.get("/boom")
    async def boom() -> None:
        raise RuntimeError("sensitive implementation detail")

    with TestClient(test_app, raise_server_exceptions=False) as client:
        response = client.get("/boom", headers={"X-Request-ID": "failure-123"})

    assert response.status_code == 500
    assert response.json() == {
        "success": False,
        "message": "An unexpected error occurred.",
        "data": None,
        "metadata": {
            "request_id": "failure-123",
            "api_version": "v1",
            "pagination": None,
        },
        "errors": [
            {
                "code": "internal_error",
                "message": "Internal server error.",
                "details": None,
            }
        ],
    }
    assert "sensitive implementation detail" not in response.text
