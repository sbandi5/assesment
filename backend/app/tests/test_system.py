from fastapi.testclient import TestClient


def assert_envelope(body: dict[str, object]) -> None:
    assert set(body) == {"success", "message", "data", "metadata", "errors"}


def test_health(client: TestClient) -> None:
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.headers["X-Request-ID"]
    body = response.json()
    assert_envelope(body)
    assert body["success"] is True
    assert body["data"]["status"] == "healthy"
    assert body["data"]["environment"] == "test"
    assert body["errors"] == []


def test_version(client: TestClient) -> None:
    response = client.get("/api/v1/version")

    assert response.status_code == 200
    body = response.json()
    assert_envelope(body)
    assert body["data"]["api_version"] == "v1"


def test_ping_preserves_request_id(client: TestClient) -> None:
    response = client.get("/api/v1/ping", headers={"X-Request-ID": "test-request-123"})

    assert response.status_code == 200
    assert response.headers["X-Request-ID"] == "test-request-123"
    assert response.json()["metadata"]["request_id"] == "test-request-123"
    assert response.json()["data"] == {"reply": "pong"}


def test_not_found_uses_standard_envelope(client: TestClient) -> None:
    response = client.get("/api/v1/missing")

    assert response.status_code == 404
    body = response.json()
    assert_envelope(body)
    assert body["success"] is False
    assert body["data"] is None
    assert body["errors"][0]["code"] == "not_found"
