# Development Guide

## Coding standards

- Target Python 3.13 and annotate all public functions.
- Prefer async endpoints and SQLAlchemy sessions.
- Keep endpoint functions focused on transport concerns.
- Put use-case orchestration in services and persistence in repositories.
- Use Pydantic models for API boundaries.
- Raise reusable application exceptions instead of returning ad hoc errors.
- Never log secrets, raw tax documents, or sensitive taxpayer values.
- Avoid global mutable state.
- Add tests with every contract or infrastructure change.

## Adding a feature

1. Define request and response schemas.
2. Add SQLAlchemy models only when the data requirements are known.
3. Generate and inspect an Alembic migration.
4. Implement a repository around the injected async session.
5. Implement a service around the repository.
6. Add a thin feature router and include it in `api/v1/router.py`.
7. Add unit tests for service behavior and API tests for contracts.
8. Update API documentation.

## Migrations

Never edit a migration that has shipped. Generate revisions from registered model metadata, inspect upgrade and downgrade paths, and test both directions against PostgreSQL.

## Testing

System endpoint tests use FastAPI's test client and do not require a live database. Future repository integration tests should use a dedicated PostgreSQL test database and transaction isolation.

## Production checklist

- Set `APP_ENV=production`.
- Provide `DATABASE_URL` through a secret manager.
- Restrict `CORS_ORIGINS`.
- Run `alembic upgrade head` before application rollout.
- Run multiple Uvicorn workers behind a reverse proxy or process manager.
- Forward structured stdout logs to centralized storage.
- Configure readiness checks against `/api/v1/health`.
