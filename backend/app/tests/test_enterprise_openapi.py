from fastapi.testclient import TestClient

from app.seed.demo import TARGET_COUNTS


def test_enterprise_routes_are_documented(client: TestClient) -> None:
    schema = client.get("/openapi.json").json()
    expected_operations = {
        ("get", "/api/v1/clients"),
        ("get", "/api/v1/returns"),
        ("get", "/api/v1/dashboard"),
        ("get", "/api/v1/statistics/overview"),
        ("get", "/api/v1/statistics/returns"),
        ("get", "/api/v1/statistics/ai-confidence"),
        ("get", "/api/v1/tasks"),
        ("post", "/api/v1/tasks"),
        ("get", "/api/v1/tasks/{task_id}"),
        ("patch", "/api/v1/tasks/{task_id}"),
        ("delete", "/api/v1/tasks/{task_id}"),
        ("get", "/api/v1/notifications"),
        ("post", "/api/v1/notifications/read-all"),
        ("post", "/api/v1/notifications/{notification_id}/read"),
        ("delete", "/api/v1/notifications/{notification_id}"),
        ("get", "/api/v1/ai/processing-runs"),
        ("post", "/api/v1/ai/processing-runs"),
        ("patch", "/api/v1/ai/processing-runs/{run_id}"),
        ("get", "/api/v1/recommendations"),
        ("get", "/api/v1/recommendations/{recommendation_id}"),
        ("get", "/api/v1/health/ready"),
    }
    for method, path in expected_operations:
        assert method in schema["paths"][path], (method, path)
        operation = schema["paths"][path][method]
        assert operation["summary"]
        assert (
            "200" in operation["responses"]
            or "201" in operation["responses"]
            or "202" in operation["responses"]
        )
        assert "422" in operation["responses"]
        assert "500" in operation["responses"]


def test_seed_targets_match_enterprise_demo_requirements() -> None:
    assert TARGET_COUNTS == {
        "clients": 25,
        "documents": 120,
        "tax_returns": 75,
        "tasks": 40,
        "ai_recommendations": 250,
        "notifications": 40,
    }
