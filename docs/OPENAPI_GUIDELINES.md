# OpenAPI Guidelines

Status: normative API contract guidance  
API version: `v1`

## Contract ownership

OpenAPI 3.1 is the machine-readable source generated from the implementation; this document and
`API_SPECIFICATION.md` are its normative design input. Every operation must have a stable
`operationId`, tags, summaries, descriptions, request/response schemas, security requirements, and
examples. Breaking changes require `/api/v2`; additive optional fields may be introduced in v1.

## Transport and naming

- Base path: `/api/v1`; JSON media type: `application/json`.
- Upload initialization is JSON. Binary transfer uses the returned short-lived private-storage URL,
  never a public application endpoint.
- JSON properties and query parameters use `snake_case`; path nouns are plural.
- UUIDs use `format: uuid`. Dates use `format: date`. UTC timestamps use `format: date-time` and end
  in `Z`. Decimal money/confidence values are JSON strings to preserve precision.
- Unknown request fields are rejected. Response consumers must tolerate unknown response fields.
- `PATCH` is partial merge semantics: omitted means unchanged; explicit `null` clears a nullable
  field. Arrays replace the existing array unless an action endpoint says otherwise.

## Security declarations

Use `bearerAuth` for staff and client sessions. Operations explicitly marked public use
`security: []`. The resolved firm and actor come from the token, never `firm_id` in a request body.
Document one or more role requirements with `x-required-roles`. Client actors are additionally
restricted to their associated client and client-visible resources.

Authentication endpoints describe a future identity-provider adapter. They do not imply that
credentials are stored in the application database.

## Operation identifiers and tags

`operationId` uses lower camel case: `listClients`, `acceptAIRecommendation`. Tags use the module
names in `API_SPECIFICATION.md`. Resource operations follow:

| Action | Pattern |
| --- | --- |
| List | `list{Resources}` |
| Get | `get{Resource}` |
| Create | `create{Resource}` |
| Update | `update{Resource}` |
| Delete | `delete{Resource}` |
| Domain command | `{verb}{Resource}` |

## Standard envelope

All application responses use:

```json
{
  "success": true,
  "data": {},
  "meta": {
    "request_id": "2a4369c1-9718-4a95-82dd-f7638d99d854",
    "api_version": "v1",
    "pagination": null
  },
  "errors": []
}
```

`data` is an object, array, or `null`. `errors` is always an array. `meta.request_id` is also
returned as `X-Request-ID`. A client-supplied valid `X-Request-ID` is echoed; otherwise the server
generates one.

Collection pagination:

```json
{
  "page": 1,
  "page_size": 25,
  "total": 143,
  "next": "/api/v1/clients?page=2&page_size=25",
  "previous": null
}
```

`page` starts at 1; `page_size` defaults to 25 and is limited to 1–100. Stable high-volume feeds
may additionally expose an opaque `cursor`, but must retain the documented page contract in v1.

## Standard error schema

```json
{
  "success": false,
  "data": null,
  "meta": {
    "request_id": "2a4369c1-9718-4a95-82dd-f7638d99d854",
    "api_version": "v1"
  },
  "errors": [
    {
      "code": "validation_error",
      "message": "tax_year must be between 1900 and 2100.",
      "field": "tax_year",
      "location": "body",
      "details": {"minimum": 1900, "maximum": 2100}
    }
  ]
}
```

Never expose stack traces, SQL, object-storage keys, model prompts, secrets, or unredacted taxpayer
data in errors.

| Status | Stable code | Meaning |
| --- | --- | --- |
| 400 | `bad_request` | Malformed syntax or invalid command combination |
| 401 | `unauthorized` | Missing, invalid, or expired session |
| 403 | `forbidden` | Authenticated actor lacks tenant/resource permission |
| 404 | `not_found` | Resource is absent, deleted, or intentionally concealed |
| 409 | `conflict` | Uniqueness, stale state, invalid transition, or idempotency conflict |
| 422 | `validation_error` | Schema/field validation failed |
| 429 | `rate_limited` | Request quota exceeded; return `Retry-After` |
| 500 | `internal_error` | Safe unexpected failure |

Validation may return several errors in deterministic request-field order. `field` is a JSON Pointer
for nested bodies. Authentication failures do not reveal whether an identity exists.

## Filtering, sorting, and search

Collection filters use repeated parameters for multi-value OR semantics:
`status=open&status=in_progress`. Different filters combine with AND. Ranges use `_from` and `_to`.
Common filters are `status`, `priority`, `tax_year`, `assignee_id`, `document_type`,
`confidence_min`, `confidence_max`, `workflow_step`, `due_from`, and `due_to`.

`sort` is a comma-separated allowlisted list; prefix descending fields with `-`, for example
`sort=-updated_at,display_name`. Invalid sort fields return 422. Lists have a deterministic `id`
tie-breaker. `q` is trimmed, Unicode-normalized, limited to 2–200 characters, and never interpreted
as SQL syntax.

## Concurrency, idempotency, and caching

- Mutable detail responses return an `ETag`. `PATCH`, `DELETE`, and state-changing commands require
  `If-Match`; mismatch returns `409 stale_resource`.
- Create and command operations that may be retried accept `Idempotency-Key` (1–160 printable
  characters). Reuse with a different body returns `409 idempotency_conflict`.
- Successful create returns 201 and `Location`. Soft delete returns 204 with no envelope.
- GET may use `ETag`/`If-None-Match` and return 304. Sensitive responses use
  `Cache-Control: private, no-store`.

## Schema composition

Define reusable components for envelopes, errors, pagination, identifiers, timestamps, enums, money,
confidence, actors, and links. Use `allOf` for shared fields and discriminators only for true
polymorphism. Every property states nullability, bounds, patterns, and examples. Enums match
`database-design.md` exactly.

List schemas are intentionally smaller than detail schemas. Immutable AI output/evidence fields are
`readOnly`. Server-derived identifiers, audit fields, effective values, and signed URLs are never
accepted from request bodies.

## Accessibility and generated-client quality

Descriptions must explain status meaning rather than repeat field names. Human-readable messages
are not stable programmatic contracts; codes and fields are. Avoid ambiguous unions, free-form
objects, and nullable/optional confusion. CI must lint the OpenAPI file, detect breaking changes,
validate examples against schemas, and generate at least one typed client as a contract smoke test.
