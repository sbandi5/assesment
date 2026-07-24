# Ledgerly

Ledgerly is the frontend foundation for an AI-assisted tax operations platform. This stage intentionally contains no assessment-challenge business logic, backend, authentication, OCR, or AI integration. The application shell and all visible data are powered by typed mocks.

## Stack

- Next.js 15 with App Router and React 19
- Strict TypeScript with `@/*` absolute imports
- Tailwind CSS v4 and shadcn/ui conventions
- Radix primitives for accessible menus and overlays
- Lucide React icons
- Motion for restrained layout and overlay transitions
- ESLint and Prettier

## Architecture

The project uses feature boundaries for product domains and centralized shell components for global behavior.

Database and domain architecture:

- [Domain model](docs/domain-model.md)
- [PostgreSQL database design](docs/database-design.md)
- [Database ER diagrams](docs/database-er-diagram.md)
- [Architecture decisions](docs/database-decisions.md)

```text
app/                              Route entry points and global styles
  ai-assistant/page.tsx
  documents/page.tsx
  messages/page.tsx
  reports/page.tsx
  returns/page.tsx
  settings/page.tsx
  tasks/page.tsx
components/
  layout/                         Reusable application shell
    app-context.tsx               Role and notification state
    app-shell.tsx                 Global composition and page transitions
    breadcrumbs.tsx               Path-aware orientation
    notification-panel.tsx        Filterable notification drawer
    page-layout.tsx               PageLayout, Toolbar, ContentSection
    quick-action-menu.tsx         Role-aware floating actions
    role-switcher.tsx             Mock role selection
    search-overlay.tsx            Grouped global search
    sidebar.tsx                   Desktop, collapsed, and mobile navigation
    top-nav.tsx                   Workspace and account controls
  shared/                         Cross-feature product patterns
  ui/                             Low-level design-system primitives
features/
  shared/api/navigation-data.ts   Navigation, search, action, and notification mocks
  shared/components/              Reusable page framework
types/
  navigation.ts                   Shell contracts
  domain.ts                       Product-domain contracts
```

Routes stay intentionally thin. Shared behavior belongs in `components/layout`, while future challenge-specific UI should be added under its matching `features` directory.

## Navigation architecture

`navigation-data.ts` is the single source of truth for sidebar items. Each item declares:

- a stable key and route;
- a Lucide icon and user-facing label;
- the roles allowed to see it;
- an optional mock count.

`Sidebar` filters this configuration through `AppContext`, resolves active state from `usePathname`, and supports expanded, collapsed, and mobile-drawer modes. The shell owns responsive content offsets so individual pages do not need sidebar awareness.

## Routing

The App Router provides clean routes for all product areas:

| Area         | Route           |
| ------------ | --------------- |
| Dashboard    | `/`             |
| Returns      | `/returns`      |
| Documents    | `/documents`    |
| Messages     | `/messages`     |
| Tasks        | `/tasks`        |
| AI Assistant | `/ai-assistant` |
| Reports      | `/reports`      |
| Settings     | `/settings`     |

Every route uses the same shell from the root layout. Placeholder pages compose `PageLayout`, `Toolbar`, `ContentSection`, and `EmptyState`, providing a consistent frame for future challenge implementations without duplicating layout code.

## Layout system

```text
RootLayout
└── AppShell
    └── AppProvider
        └── Shell
            ├── Sidebar
            ├── TopNav
            │   ├── Breadcrumbs
            │   ├── Global search trigger
            │   ├── Workspace control
            │   ├── RoleSwitcher
            │   ├── Notification trigger
            │   ├── Theme toggle
            │   └── Profile menu
            ├── Routed page content
            ├── QuickActionMenu
            ├── SearchOverlay
            └── NotificationPanel
```

Desktop uses an expandable 256px sidebar that collapses to 76px. Tablet and mobile use an animated off-canvas drawer. Content containers set readable maximum widths and responsive page padding. Tables retain horizontal overflow behavior on small screens.

## Role switching and permissions

The mock role switcher supports:

- Client
- Tax Preparer
- Reviewer
- Administrator

Changing roles immediately recalculates visible navigation and quick actions. Reports are restricted to reviewers and administrators; the AI Assistant is available only to staff roles. If a role change makes the current route unavailable, the shell safely returns the user to Dashboard.

This is presentation-layer permission modeling only. It is not authentication or a security boundary.

## Global search

The search overlay opens from the top navigation or with `Cmd/Ctrl + K`. Mock results cover returns, clients, documents, tasks, messages, and AI suggestions. Results are filtered locally, grouped by category, and use existing routes so every selection remains navigable.

Search state is deliberately local to the overlay. Replacing the mock array with an API or search service later will not require restructuring the shell.

## Notifications and quick actions

The notification center uses typed mock data and supports:

- unread counts;
- all/unread filters;
- marking one notification as read;
- marking every notification as read;
- navigation to the related product area.

Quick actions are defined per role. The floating menu adapts immediately when the active role changes and provides a consistent future entry point for upload, messaging, task, review, and AI workflows.

## Component hierarchy

- `PageLayout`: standard page width, header, toolbar, and content rhythm.
- `PageHeader`: title, description, eyebrow, and page-level actions.
- `Toolbar`: responsive search, filter, and bulk-action surface.
- `ContentSection`: bordered content region with heading and optional action.
- `Sidebar` and `TopNav`: persistent global navigation.
- `Breadcrumbs`: generated from the current path and ready for deeper object routes.
- `RoleSwitcher`: mock context and permission selector.
- `SearchOverlay`: keyboard-accessible grouped search.
- `NotificationPanel`: animated, filterable side panel.
- `QuickActionMenu`: role-aware action launcher.

Design primitives remain in `components/ui`; product-aware patterns belong in `components/shared` or their feature.

## Enterprise component library

The reusable component system is organized by interaction domain rather than by assessment challenge:

- `components/forms`: validated form composition, inputs, selection controls, uploads, tags, dynamic arrays, and validation summaries.
- `components/tables`: TanStack-powered sorting, filtering, pagination, resizing, selection, column visibility, bulk actions, and table states.
- `components/documents`: document lists and a rendering-agnostic preview architecture with navigation, zoom, overlays, metadata, and versions.
- `components/ai`: generic recommendations, confidence, reasoning, evidence, review, status, and human-override patterns.
- `components/workflow`: timelines, steppers, progress, tasks, assignments, priorities, due dates, and approvals.
- `components/feedback`: messages, conversations, notifications, comments, errors, empty states, and skeletons.
- `components/cards`: dashboard-neutral metric, activity, action, deadline, attention, and progress cards.
- `components/search`: generic search input, dialog, grouped results, filters, and recent searches.
- `components/onboarding`: wizard, step, checklist, question, progress-sidebar, and completion patterns.
- `components/charts`: lightweight accessible placeholders ready to be replaced by a charting library when requirements call for one.

`components/index.ts` provides a consolidated export surface. The library uses React Hook Form and Zod for typed validation, TanStack Table for enterprise table state, Radix for accessible controls, Lucide for icons, and Motion for restrained transitions.

## Accessibility and interaction

- Semantic navigation landmarks and labeled dialogs.
- Keyboard-accessible Radix menus and profile controls.
- Visible focus rings on interactive elements.
- `Escape` closes global search; `Cmd/Ctrl + K` opens it.
- Color is never the only active or unread indicator.
- Motion is short and functional, with reduced-motion behavior respected globally.
- Mobile overlays provide explicit dismissal controls and large touch targets.
- Light and dark themes use semantic CSS variables and device-local preference storage.

## Mock data

`features/shared/api/navigation-data.ts` contains shell-specific JSON-like records. `features/shared/api/mock-data.ts` contains strongly typed domain fixtures, and `mock-api.ts` provides asynchronous mock methods with simulated latency.

## Adding a future challenge

1. Keep the route entry point thin.
2. Add challenge behavior under the relevant `features/<feature>` directory.
3. Extend typed mock data before connecting UI.
4. Compose the existing page framework and design primitives.
5. Add navigation only through the centralized configuration.
6. Keep role visibility explicit and treat it as mock UX behavior, not authorization.

## Environment

Copy `.env.example` to `.env.local`. Only public, non-secret demo settings are currently accepted.

## Development

```bash
npm install
npm run dev
npm run lint
npm run build
```
