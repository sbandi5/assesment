# Ledgerly

Frontend foundation for an AI-assisted tax operations platform. It is intentionally backend-free: users, documents, returns, tasks, messages, statuses, and AI suggestions are strongly typed mock data.

## Stack

- Next.js 15 with App Router and React 19
- TypeScript in strict mode with `@/*` absolute imports
- Tailwind CSS v4 and shadcn/ui conventions
- Radix primitives for accessible overlays and menus
- `next-themes` for light, dark, and system themes
- ESLint and Prettier

## Architecture

The project uses feature-based boundaries. Product behavior stays close to its domain, while primitives and cross-feature building blocks remain shared.

```text
app/                         Routes, global styles, metadata, loading UI
components/
  layout/                    App shell, navigation, breadcrumbs, page layout
  providers/                 Global React providers
  shared/                    Cross-feature product components
  ui/                        Design-system primitives (shadcn style)
features/
  dashboard/                 Dashboard UI and domain presentation
  documents/                 Document workflows and source traceability
  returns/                   Return preparation and review
  messages/                  Client and internal collaboration
  onboarding/                First-run client workflow
  ai/                        AI suggestions, evidence, and approval flows
  shared/api/                Typed mock datasets and API facade
types/                       Shared domain contracts
lib/                         Environment, formatting, and utilities
```

## Mock API

`features/shared/api/mock-data.ts` is the local source of truth. `mock-api.ts` exposes asynchronous, typed methods and simulates network latency, so components can later move to `fetch` or a query client without changing domain contracts. No OCR, authentication, AI inference, persistence, or external network calls are implemented.

## Design system

CSS variables in `app/globals.css` define semantic colors for both themes. `components/ui` contains reusable buttons, cards, badges, tables, dialogs, and skeletons. `components/shared` contains product-level patterns including `SectionCard`, `EmptyState`, `StatusBadge`, and `ProgressIndicator`.

## Add a feature

1. Add domain types to `types/domain.ts` or a feature-local `types.ts`.
2. Create `features/<feature-name>` with `components`, `api`, and `hooks` only as needed.
3. Extend mock data and the facade before wiring UI.
4. Compose existing primitives; avoid feature-specific styling in `components/ui`.
5. Add the route in `app` and keep route files thin.

## Environment

Copy `.env.example` to `.env.local`. Only public, non-secret demo settings are currently accepted.

## Development

```bash
npm install
npm run dev
npm run lint
npm run build
```
