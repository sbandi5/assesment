# API Conventions

## Versioning

Public endpoints are mounted below `/api/v1`. Breaking contract changes require a new version; additive fields may remain within the current version.

## Response envelope

Every endpoint and handled error returns:

```json
{
  "success": true,
  "message": "Service is healthy.",
  "data": {},
  "metadata": {
    "request_id": "5df...",
    "api_version": "v1",
    "pagination": null
  },
  "errors": []
}
```

- `success`: machine-readable outcome.
- `message`: concise human-readable summary.
- `data`: typed payload or `null`.
- `metadata`: request tracing, API version, and optional pagination.
- `errors`: zero or more structured errors.

## Errors

Errors contain a stable `code`, safe `message`, and optional `details`. Built-in codes include `validation_error`, `not_found`, `conflict`, `unauthorized`, and `internal_error`.

Internal exceptions are logged with their request ID but never expose stack traces or secrets to clients.

## Request IDs

Clients may send `X-Request-ID`. Otherwise the middleware generates one. The value is returned in both the response header and envelope metadata.

## Pagination

Collection endpoints should use `metadata.pagination` with `page`, `page_size`, `total_items`, and `total_pages`. Pagination is omitted for non-collection responses.

## Naming and dates

- JSON fields use `snake_case`.
- Timestamps use timezone-aware ISO 8601 UTC values.
- Money should use integer minor units or explicit decimal types, never floats.
- Endpoint nouns are plural and lowercase.
