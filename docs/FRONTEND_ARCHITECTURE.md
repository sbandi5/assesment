# Frontend Architecture

Ledgerly uses a modular Next.js 15 App Router architecture. This layer provides
application plumbing only; assessment workflows and tax business rules belong
in feature modules built on top of it.

## Folder structure

The existing project keeps `app/` and `components/` at the repository root.
This preserves the current Next.js routes and the concurrently developed
component library. New framework-agnostic infrastructure lives under `src/`:

```text
app/                  Next.js routes, boundaries, and placeholder pages
components/           Shared visual component library and application shell
features/             Existing feature entry points
src/
  api/                Axios client, errors, query client, keys, base hooks
  assets/             Importable static assets
  components/         Infrastructure-only accessibility/loading helpers
  config/             Validated environment and feature flags
  constants/          Routes, permissions, statuses, themes, document types
  contexts/           Authentication and notification contexts
  features/           Destination for future domain feature modules
  forms/              React Hook Form and Zod integration helpers
  hooks/              Reusable browser, collection, async, and storage hooks
  lib/                Low-level accessibility helpers
  providers/          Root application provider composition
  schemas/            Central Zod validation schemas
  services/           Service contracts without concrete business behavior
  stores/             Small Zustand UI-state stores
  styles/             Feature-specific style modules when needed
  types/              API and domain contracts
  utils/              Formatting, files, search, status, and confidence helpers
```

This split avoids a disruptive migration while another task changes shared
components. A future coordinated migration may move root modules into `src/`
after all consumers and aliases can be updated atomically.

## Application lifecycle

`app/layout.tsx` mounts `RootProviders`, the skip link, and the existing
application shell. Providers are ordered from broadest to narrowest:

1. Global error boundary
2. Theme provider
3. TanStack Query provider
4. Application configuration provider
5. Placeholder authentication provider
6. Notification provider
7. Modal provider
8. Command palette provider

The shell then owns responsive navigation and route transitions. Route-level
errors use `app/error.tsx`; root failures use `app/global-error.tsx`; 404,
unauthorized, forbidden, and offline states have dedicated routes.

## Routing

The App Router exposes infrastructure for dashboard, clients, returns,
documents, tasks, messages, notifications, search, settings, onboarding, and
review. Existing feature pages are unchanged. Newly introduced routes render
neutral placeholders and intentionally contain no workflows or business data.

Route paths are centralized in `src/constants/routes.ts`. Use those constants
instead of repeating string literals in navigation or redirects.

## State management

Zustand is reserved for synchronous cross-component UI state:

- `UIStore` — navigation chrome and route-loading state
- `NavigationStore` — active and previous paths
- `ModalStore` — serializable modal descriptors
- `NotificationStore` — client-side notification state
- `SearchStore` — command palette and recent queries
- `PreferencesStore` — theme, density, and feature flags
- `DocumentViewerStore` — document/page/zoom presentation state
- `ReviewPanelStore` — review panel visibility and selection

Server state belongs in TanStack Query, not Zustand. Local form state belongs
in React Hook Form. Component-local state should remain local.

## API layer and services

`src/api/client.ts` configures Axios with a base URL, timeout, typed request
helper, placeholder access-token resolver, cancellation through
`AbortSignal`, and normalized errors. No real endpoints are implemented.

Service interfaces in `src/services/` define boundaries for clients, returns,
documents, AI recommendations, tasks, search, dashboards, and messages.
Concrete mock or production adapters can implement these contracts later.

TanStack Query uses one browser-scoped `QueryClient`. Retry behavior avoids
retrying client errors and retries transient/server failures at most twice.
Query keys are centralized and base query/mutation hooks share the `APIError`
contract.

## Forms and validation

Central Zod schemas validate clients, returns, tasks, documents,
recommendations, messages, and search input. Form helpers connect schemas to
React Hook Form, flatten client validation errors, and map structured API field
errors back onto fields. `FieldWrapper` supplies consistent label,
description, required, and accessible error relationships without replacing
the shared visual input components.

## Hooks and utilities

Reusable hooks cover debounce, disclosure, pagination, sorting, selection,
search, infinite intersection, keyboard shortcuts, local/session storage,
window size, clipboard, previous values, and async operations. Utilities are
side-effect-free except explicit browser download and ARIA announcement
helpers.

## Accessibility and responsiveness

The root layout includes a keyboard-visible skip link. Main content is
focusable, all infrastructure loading states expose status semantics, field
errors are associated through `aria-describedby`, and live announcements are
available through an ARIA helper. Existing global styles provide visible focus
rings and disable nonessential motion when reduced motion is requested.

The current application shell remains desktop-first with tablet and mobile
navigation behavior. New placeholders inherit that shell rather than creating
parallel navigation.

## Adding a feature

1. Add domain types and input schemas.
2. Define or extend a service interface.
3. Add query keys and feature-specific query hooks.
4. Create a feature module that consumes the existing component library.
5. Add its route under `app/` and use route constants for navigation.
6. Keep server state in TanStack Query and add a Zustand store only for
   genuinely shared UI state.
7. Add focused tests around contracts, schemas, utilities, and integration
   boundaries.
