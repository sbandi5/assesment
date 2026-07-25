# Backend Architecture

## Principles

- Version the HTTP boundary independently of internal modules.
- Keep routers thin and services responsible for use cases.
- Keep persistence behind repositories.
- Inject sessions and collaborators rather than creating them inside features.
- Use typed settings and schemas at every external boundary.
- Return stable response and error shapes.
- Keep infrastructure reusable without prematurely creating business abstractions.

## Folder map

```text
backend/
  alembic/               Migration environment and future revisions
  app/
    api/v1/              Versioned endpoint composition
    config/              Typed environment settings
    core/                Logging, exceptions, and handlers
    database/            Declarative base, engine, and sessions
    dependencies/        FastAPI dependency aliases
    middleware/          Request context and access logging
    models/              Future SQLAlchemy business models
    repositories/        Persistence boundaries
    routers/             Future feature-level routers
    schemas/             Pydantic request and response contracts
    seed/                Future development-only seed workflows
    services/            Business use-case layer
    tests/               API and unit tests
    utils/               Framework-independent helpers
    main.py              Application factory and lifecycle
```

## Request flow

```text
HTTP request
  -> CORS middleware
  -> request context and structured logging
  -> versioned router
  -> dependency injection
  -> future feature service
  -> future repository
  -> async SQLAlchemy session
  -> PostgreSQL
```

Responses and exceptions return through centralized handlers, which preserve the request identifier for traceability.
The global exception middleware is a final safety net for failures that occur outside the
registered FastAPI exception handlers; it always returns the same safe response envelope.

## Feature extension pattern

A future feature should own its schemas, repository, service, and router while importing only shared infrastructure. Business models are registered through `app.models`, allowing Alembic to discover metadata. Cross-feature imports should go through explicit service contracts rather than reaching into repositories.

## Database boundaries

SQLAlchemy 2.0 is configured with asyncpg and an async session factory. A request receives one session through dependency injection. Repositories receive the session; services receive repositories. Transactions should be committed at the service/use-case boundary once domain workflows exist.

Alembic uses the same environment-derived URL and naming conventions as the application. No initial migration is generated because this phase contains no business tables.
