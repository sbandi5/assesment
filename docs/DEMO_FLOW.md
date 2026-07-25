# Ledgerly Reviewer Demo Flow

## Recommended reviewer path

1. Start at **Dashboard** (`/dashboard`) and review the KPI cards, return status chart, AI confidence distribution, activity, deadlines, tasks, and recent documents.
2. Open **Clients** (`/clients`) from the sidebar.
3. Open **Summit Ridge Partners**, then select the **Returns** tab in the client details drawer.
4. Open the **2025 Federal Return** (`/returns/RET-2024-0184`).
5. Select **Open document review** to enter the AI review workspace (`/review`).
6. Review the document, confidence indicators, extracted values, evidence, and recommendation actions. Select **Complete review** to continue.
7. Review the task queue (`/tasks`), then open **Notifications** (`/notifications`) from the task-page action or application header.

## Features to demonstrate

- Responsive application shell, global search, breadcrumbs, notifications, theme switcher, and user menu
- Dashboard KPIs, charts, activity widgets, deadlines, and quick actions
- Client search, filtering, sorting, pagination, create/edit dialogs, delete confirmation, and the details drawer
- Return summary and the handoff into document review
- Three-panel AI document review workspace with document navigation, zoom controls, progress, confidence, evidence, and recommendation actions
- Task list and task details
- Keyboard-visible focus states, mobile navigation, loading fallbacks, empty states, error handling, and the not-found experience

## Mock-data disclosure

Ledgerly is a frontend-only case-study experience. All clients, returns, documents, recommendations, tasks, activity, and notifications are supplied by local mock data. Actions update transient client-side state only and do not call a backend, authenticate a user, upload a file, or run an AI model.

## Intentionally incomplete areas

- Documents, Messages, Settings, and Onboarding use polished placeholder screens.
- Upload, account, and administrative actions are presentation-only unless included in the reviewer path above.
- Changes are not persisted after a page reload.
- Authentication, authorization, backend APIs, OCR, document storage, and live AI inference are outside the frontend case-study scope.
