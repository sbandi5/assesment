# Ledgerly

Ledgerly is an executive-demo implementation of an AI-assisted tax operations workspace. It combines a production-style Next.js frontend, typed mock product data, and a FastAPI document-review service foundation.

![Ledgerly dashboard](docs/screenshots/dashboard.jpg)

![Ledgerly client management](docs/screenshots/clients.jpg)

## Features

- Executive dashboard with KPIs, return-status and AI-confidence charts, deadlines, activity, tasks, documents, and quick actions
- Enterprise client management with search, filtering, sorting, pagination, create/edit dialogs, delete confirmation, and a tabbed details drawer
- Tax return list and return-detail workflow
- Three-panel AI document review workspace with source navigation, zoom/page controls, evidence, confidence, recommendation decisions, and audit history
- Task table and board views, task details, validation, checklists, comments, assignment, and status controls
- Global search, searchable notification center, role-aware navigation, breadcrumbs, dark mode, and responsive mobile navigation
- Loading, empty, offline, unauthorized, forbidden, error, and not-found experiences
- Typed document-processing and recommendation API examples

## Architecture

```text
app/                    Next.js App Router pages, route handlers, and fallbacks
components/
  layout/               Application shell, navigation, search, notifications
  ui/                   Low-level design-system primitives
  forms|tables|.../     Reusable enterprise component families
features/
  dashboard/            Dashboard experience
  documents/            Document collection experience
  notifications/        Notification center
  returns/              Return list and detail experiences
  search/               Global and advanced search
  tasks/                Task workflow
  shared/               Typed fixtures and shared page patterns
src/
  api/                  HTTP client, errors, and query keys
  hooks/                Query and domain hooks
  providers/            Application, theme, query, and error providers
  services/             Typed service contracts
  stores/               Local UI state
backend/
  app/api/              Versioned FastAPI routers
  app/repositories/     Data-access layer
  app/services/         Document-review business orchestration
  app/schemas/          Pydantic request and response contracts
  app/models/           SQLAlchemy domain models
  alembic/              PostgreSQL migrations
docs/                   API, database, demo, and design documentation
```

Routes remain thin and delegate product behavior to feature modules. Shared shell behavior lives in `components/layout`; reusable product patterns live in the component library; network access is isolated behind typed services and TanStack Query hooks.

## Installation

### Frontend

Requirements: Node.js 22.13 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

The development server prints its local URL. Run the complete frontend quality gate with:

```bash
npm run check
```

### Backend

Requirements: Python 3.12+, PostgreSQL 16+, and Docker for the supplied local database workflow.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e ".[dev]"
cp .env.example .env
docker compose up -d postgres
alembic upgrade head
uvicorn app.main:app --reload
```

Backend validation:

```bash
pytest
ruff check .
mypy app
```

## Routes

| Experience | Route |
| --- | --- |
| Dashboard | `/dashboard` |
| Clients | `/clients` |
| Returns | `/returns` |
| Return details | `/returns/:returnId` |
| Documents | `/documents` |
| AI document review | `/review` |
| AI processing | `/ai-assistant` |
| Tasks | `/tasks` |
| Task details | `/tasks/:taskId` |
| Notifications | `/notifications` |
| Search | `/search` |
| Messages, reports, settings, onboarding | Corresponding top-level route |

`/` redirects to `/dashboard`.

## API

The frontend defaults to a deterministic document-review demo transport so the assessment remains self-contained. Set `NEXT_PUBLIC_USE_MOCK_DOCUMENT_API=false` to use the service configured by `NEXT_PUBLIC_API_URL`, which defaults to `http://localhost:8000/api/v1`.

Document-review endpoints:

```text
GET   /api/v1/documents
GET   /api/v1/documents/{id}
GET   /api/v1/documents/{id}/pages
GET   /api/v1/documents/{id}/recommendations
PATCH /api/v1/recommendations/{id}
POST  /api/v1/recommendations/{id}/accept
POST  /api/v1/recommendations/{id}/reject
```

FastAPI documentation is available at `/docs` and the OpenAPI document at `/openapi.json` while the backend is running. See [API specification](docs/API_SPECIFICATION.md) and [API examples](docs/API_EXAMPLES.md).

## Demo flow

1. Review dashboard KPIs, charts, deadlines, and quick actions.
2. Open Clients and select Summit Ridge Partners.
3. Use the Returns tab in the client drawer and open the federal return.
4. Open the document-review workspace.
5. Review confidence, extracted values, evidence, and recommendations.
6. Continue to Tasks and finish at Notifications.

The detailed presenter script is in [DEMO_FLOW.md](docs/DEMO_FLOW.md).

## Accessibility and responsive behavior

- Skip link and semantic landmarks
- Keyboard-operable menus, tabs, dialogs, drawers, tables, and search
- Visible focus treatment and labeled icon controls
- Accessible status, loading, progress, and validation messaging
- Reduced-motion support
- Desktop, laptop, tablet, and mobile shell layouts
- Horizontally scrollable tables at narrow widths

## Known limitations

- This is a case-study application, not a production tax filing system.
- Most product data and actions are local mocks and reset after reload.
- Live document-review integration requires PostgreSQL plus seeded data; the default assessment experience uses the typed in-memory transport.
- Authentication, authorization enforcement, OCR, file storage, and live AI inference are not implemented.
- Upload, export, attachment, workspace, account, and some placeholder-module actions are intentionally presentation-only.
- Messages, reports, settings, and onboarding are lightweight placeholders.
- The deployed frontend does not include a hosted FastAPI/PostgreSQL environment.

## Additional documentation

- [Design system](docs/DESIGN_SYSTEM.md)
- [Demo flow](docs/DEMO_FLOW.md)
- [Domain model](docs/domain-model.md)
- [Database design](docs/database-design.md)
- [Database ER diagram](docs/database-er-diagram.md)
- [Backend architecture](backend/docs/ARCHITECTURE.md)
