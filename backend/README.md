# Ledgerly API

Enterprise-demo FastAPI service for Ledgerly. It provides a normalized
PostgreSQL model, Alembic migration, repository/service boundaries,
dependency-injected routers, consistent response envelopes, document review,
task and notification workflows, dashboard statistics, AI processing records,
recommendation review, deterministic seed data, and test foundations.

## Requirements

- Python 3.12+
- PostgreSQL 16+

## Setup

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
cp .env.example .env
```

Create the local database configured by `DATABASE_URL`, then run:

```bash
docker compose up -d postgres
alembic upgrade head
python -m app.seed.demo
uvicorn app.main:app --reload
```

Development documentation is available at `http://localhost:8000/docs`.

## Commands

```bash
pytest
ruff check .
ruff format --check .
mypy app
alembic revision --autogenerate -m "describe change"
alembic upgrade head
```

## Endpoint groups

- System: health, readiness, version, and ping
- Clients and returns: filterable, sortable, paginated lists
- Documents: review queue, detail, pages, and document recommendations
- Statistics and dashboard: KPI overview, return status, AI confidence, and
  dashboard aggregation
- Tasks: list, create, detail, update, and soft delete
- Notifications: list, detail, mark read, mark all read, and delete
- AI processing: list, queue, detail, and state transitions
- Recommendations: list, detail, edit, accept, and reject

The complete operation list and request models are available in OpenAPI at
`/docs` and `/openapi.json`.

All responses use the conventions in [API_CONVENTIONS.md](docs/API_CONVENTIONS.md).

## Configuration

Settings are loaded from environment variables and an optional `.env` file using Pydantic Settings and python-dotenv. Production secrets must be supplied by the runtime, never committed.

The application fails fast when a setting has an invalid type or unsupported environment. Database pools use connection pre-ping and async SQLAlchemy sessions.

## Demo boundaries

The database and APIs are real. External integrations remain mocked:

- authentication and tenant identity are represented by explicit `firm_id` and
  `recipient_id` values;
- AI processing endpoints record and transition jobs but do not invoke a model;
- document storage keys are metadata only and do not connect to object storage;
- OCR, email delivery, tax calculation, e-filing, and background workers are
  not included.

Future production work should follow
[ARCHITECTURE.md](docs/ARCHITECTURE.md) and
[DEVELOPMENT.md](docs/DEVELOPMENT.md).
