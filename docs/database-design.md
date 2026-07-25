# PostgreSQL Database Design

Status: proposed specification  
Target: PostgreSQL 16+, SQLAlchemy 2.x compatible  
Implementation: intentionally deferred

## Conventions

- Primary keys: `uuid NOT NULL DEFAULT gen_random_uuid()`.
- Time: UTC `timestamptz`; the application and database sessions use UTC.
- Names: snake_case tables, columns, constraints, and indexes.
- Tenant ownership: `firm_id uuid NOT NULL`; tenant tables expose `UNIQUE (firm_id, id)` where composite tenant-safe FKs are used.
- Mutable aggregate timestamps: `created_at`, `updated_at`, both `timestamptz NOT NULL DEFAULT now()`.
- Actor audit columns: `created_by`, `updated_by`, nullable UUID FKs to users when system operations are possible.
- Soft deletion: `deleted_at timestamptz NULL`, `deleted_by uuid NULL`.
- Money: `numeric(18,2)` plus ISO currency code; never floating point.
- Confidence: `numeric(5,4)` constrained to 0-1.
- Extensible metadata: `jsonb NOT NULL DEFAULT '{}'::jsonb` only where documented.
- FK deletion defaults to `RESTRICT`; explicit `CASCADE` is limited to true owned children.
- All tenant FK targets must belong to the same firm. Prefer composite FKs `(firm_id, target_id) -> target(firm_id, id)`.

**Legend.** MVP columns are unmarked. `[Future]` columns may be deferred without changing the core relationship. `UQ` denotes a unique constraint; `CK` denotes a check constraint. Every table below includes purpose, columns, keys/constraints, indexes, and deletion behavior.

## Required extensions

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
```

## Identity and tenancy

### `firms`

Purpose: tenant root and firm-level application configuration.

| Column                 | Type         | Null/default                   | Key/notes                     |
| ---------------------- | ------------ | ------------------------------ | ----------------------------- |
| id                     | uuid         | not null / `gen_random_uuid()` | PK                            |
| name                   | varchar(200) | not null                       | legal/display firm name       |
| slug                   | citext       | not null                       | UQ, stable tenant handle      |
| status                 | varchar(32)  | not null / `active`            | CK firm status                |
| timezone               | varchar(64)  | not null / `UTC`               | IANA name                     |
| settings               | jsonb        | not null / `{}`                | non-critical product defaults |
| created_at, updated_at | timestamptz  | not null / `now()`             | audit time                    |

Constraints/indexes: `UNIQUE (slug)`; CK status in `active, suspended, closed`; GIN on settings only if a real query appears.  
Deletion: no soft deletion; status closes a tenant. Physical deletion is governed and cascades only through an explicit purge workflow.

### `users`

Purpose: application identities inside one firm; no authentication credentials are specified.

| Column                 | Type              | Null/default         | Key/notes                               |
| ---------------------- | ----------------- | -------------------- | --------------------------------------- |
| id                     | uuid              | not null / generated | PK                                      |
| firm_id                | uuid              | not null             | FK firms                                |
| client_id              | uuid              | null                 | tenant-safe FK clients for client users |
| email                  | citext            | not null             | tenant-scoped identity                  |
| display_name           | varchar(200)      | not null             |                                         |
| status                 | varchar(32)       | not null / `invited` | string enum                             |
| locale                 | varchar(16)       | not null / `en-US`   |                                         |
| last_seen_at           | timestamptz       | null                 | [Future]                                |
| created_at, updated_at | timestamptz       | not null / `now()`   |                                         |
| created_by, updated_by | uuid              | null                 | tenant-safe FK users                    |
| deleted_at, deleted_by | timestamptz, uuid | null                 | selective soft deletion                 |

Constraints/indexes: partial UQ `(firm_id, email) WHERE deleted_at IS NULL`; UQ `(firm_id,id)`; indexes `(firm_id,status) WHERE deleted_at IS NULL`, `(firm_id,client_id)`.  
Deletion: soft-delete; referenced immutable events retain user ID. Email reuse requires an explicit recovery policy.

### `roles`

Purpose: coarse tenant role catalog.

| Column      | Type         | Null/default         | Key/notes    |
| ----------- | ------------ | -------------------- | ------------ |
| id          | uuid         | not null / generated | PK           |
| firm_id     | uuid         | not null             | FK firms     |
| code        | varchar(40)  | not null             | role code    |
| name        | varchar(100) | not null             | display name |
| description | text         | null                 |              |
| is_system   | boolean      | not null / true      | seeded role  |
| created_at  | timestamptz  | not null / `now()`   |              |

Constraints/indexes: UQ `(firm_id, code)`; UQ `(firm_id,id)`; seed six approved role codes.  
Deletion: restrict while assigned; deactivate/catalog migration rather than soft deletion.

### `user_roles`

Purpose: many-to-many role assignments.

| Column      | Type        | Null/default         | Key/notes                      |
| ----------- | ----------- | -------------------- | ------------------------------ |
| id          | uuid        | not null / generated | PK                             |
| firm_id     | uuid        | not null             | tenant                         |
| user_id     | uuid        | not null             | tenant-safe FK users, cascade  |
| role_id     | uuid        | not null             | tenant-safe FK roles, restrict |
| assigned_by | uuid        | null                 | tenant-safe FK users           |
| created_at  | timestamptz | not null / `now()`   |                                |

Constraints/indexes: UQ `(firm_id,user_id,role_id)`; indexes `(firm_id,role_id)`, `(firm_id,user_id)`.  
Deletion: hard-delete membership; audit material role changes in `audit_logs`.

## Client management

### `clients`

Purpose: individual or organization taxpayer served by a firm.

| Column                 | Type              | Null/default         | Key/notes                           |
| ---------------------- | ----------------- | -------------------- | ----------------------------------- |
| id                     | uuid              | not null / generated | PK                                  |
| firm_id                | uuid              | not null             | FK firms                            |
| client_code            | varchar(50)       | not null             | human-friendly tenant ID            |
| client_type            | varchar(24)       | not null             | `individual`, `organization`        |
| display_name           | varchar(240)      | not null             | searchable                          |
| legal_name             | varchar(240)      | null                 |                                     |
| status                 | varchar(32)       | not null / `active`  |                                     |
| metadata               | jsonb             | not null / `{}`      | limited extensions, not identifiers |
| created_at, updated_at | timestamptz       | not null / `now()`   |                                     |
| created_by, updated_by | uuid              | null                 | users                               |
| deleted_at, deleted_by | timestamptz, uuid | null                 | soft deletion                       |

Constraints/indexes: partial UQ `(firm_id,client_code) WHERE deleted_at IS NULL`; UQ `(firm_id,id)`; trigram `(display_name gin_trgm_ops)` scoped by firm through query; `(firm_id,status) WHERE deleted_at IS NULL`.  
Deletion: soft-delete; returns/history remain.

### `client_contacts`

Purpose: contact people and communication preferences for a client.

| Column                 | Type              | Null/default         | Key/notes              |
| ---------------------- | ----------------- | -------------------- | ---------------------- |
| id                     | uuid              | not null / generated | PK                     |
| firm_id                | uuid              | not null             | tenant                 |
| client_id              | uuid              | not null             | tenant-safe FK clients |
| name                   | varchar(200)      | not null             |                        |
| email                  | citext            | null                 |                        |
| phone                  | varchar(40)       | null                 |                        |
| relationship           | varchar(80)       | null                 |                        |
| is_primary             | boolean           | not null / false     |                        |
| preferred_channel      | varchar(24)       | null                 |                        |
| created_at, updated_at | timestamptz       | not null / `now()`   |                        |
| deleted_at, deleted_by | timestamptz, uuid | null                 |                        |

Constraints/indexes: CK at least email or phone; partial UQ `(firm_id,client_id) WHERE is_primary AND deleted_at IS NULL`; `(firm_id,client_id) WHERE deleted_at IS NULL`.  
Deletion: soft-delete.

## Tax-return lifecycle

### `tax_returns`

Purpose: central filing engagement and current-state projection.

| Column                   | Type              | Null/default         | Key/notes                  |
| ------------------------ | ----------------- | -------------------- | -------------------------- |
| id                       | uuid              | not null / generated | PK                         |
| firm_id                  | uuid              | not null             | tenant                     |
| client_id                | uuid              | not null             | tenant-safe FK clients     |
| tax_year                 | smallint          | not null             | CK 1900-2100               |
| return_type              | varchar(32)       | not null             | catalog below              |
| filing_jurisdiction      | varchar(32)       | not null / `US-FED`  |                            |
| amendment_sequence       | smallint          | not null / 0         | CK >= 0                    |
| current_status           | varchar(40)       | not null / `draft`   | current projection         |
| priority                 | varchar(16)       | not null / `normal`  |                            |
| assigned_preparer_id     | uuid              | null                 | tenant-safe FK users       |
| assigned_reviewer_id     | uuid              | null                 | tenant-safe FK users       |
| filing_deadline          | date              | null                 |                            |
| progress_percentage      | smallint          | not null / 0         | CK 0-100                   |
| blocking_reason          | text              | null                 |                            |
| next_action              | text              | null                 |                            |
| submitted_at, filed_at   | timestamptz       | null                 |                            |
| accepted_at, rejected_at | timestamptz       | null                 |                            |
| metadata                 | jsonb             | not null / `{}`      | non-core filing extensions |
| created_at, updated_at   | timestamptz       | not null / `now()`   |                            |
| created_by, updated_by   | uuid              | null                 |                            |
| deleted_at, deleted_by   | timestamptz, uuid | null                 |                            |

Constraints: partial UQ `(firm_id,client_id,tax_year,return_type,filing_jurisdiction,amendment_sequence) WHERE deleted_at IS NULL`; CK date ordering where dates coexist; CK blocking reason required for configured blocking statuses.  
Indexes: `(firm_id,current_status,priority) WHERE deleted_at IS NULL`; `(firm_id,filing_deadline) WHERE deleted_at IS NULL AND current_status NOT IN ('accepted','completed','archived')`; `(firm_id,assigned_preparer_id,current_status)`; `(firm_id,assigned_reviewer_id,current_status)`; `(firm_id,tax_year,return_type)`.  
Deletion: soft-delete; status/history/evidence remain.

### `return_assignments`

Purpose: current and historical staff responsibility.

| Column          | Type        | Null/default         | Key/notes              |
| --------------- | ----------- | -------------------- | ---------------------- |
| id              | uuid        | not null / generated | PK                     |
| firm_id         | uuid        | not null             | tenant                 |
| return_id       | uuid        | not null             | tenant-safe FK returns |
| user_id         | uuid        | not null             | tenant-safe FK users   |
| assignment_role | varchar(32) | not null             | preparer/reviewer/etc. |
| assigned_by     | uuid        | null                 | user                   |
| assigned_at     | timestamptz | not null / `now()`   |                        |
| ended_at        | timestamptz | null                 | CK >= assigned_at      |

Constraints/indexes: partial UQ `(firm_id,return_id,user_id,assignment_role) WHERE ended_at IS NULL`; `(firm_id,user_id,assignment_role,ended_at)` supports workload.  
Deletion: append/end assignment; do not delete history.

### `return_status_history`

Purpose: immutable lifecycle transitions.

| Column      | Type        | Null/default         | Key/notes              |
| ----------- | ----------- | -------------------- | ---------------------- |
| id          | uuid        | not null / generated | PK                     |
| firm_id     | uuid        | not null             | tenant                 |
| return_id   | uuid        | not null             | tenant-safe FK returns |
| from_status | varchar(40) | null                 | null for creation      |
| to_status   | varchar(40) | not null             |                        |
| reason      | text        | null                 |                        |
| changed_by  | uuid        | null                 | user/system            |
| changed_at  | timestamptz | not null / `now()`   |                        |
| request_id  | uuid        | null                 | trace correlation      |

Constraints/indexes: CK `from_status IS NULL OR from_status <> to_status`; `(firm_id,return_id,changed_at DESC)`.  
Deletion: immutable; no update/delete.

### `return_workflow_steps`

Purpose: ordered system process milestones for a return.

| Column                   | Type         | Null/default         | Key/notes  |
| ------------------------ | ------------ | -------------------- | ---------- |
| id                       | uuid         | not null / generated | PK         |
| firm_id                  | uuid         | not null             | tenant     |
| return_id                | uuid         | not null             | FK returns |
| step_key                 | varchar(80)  | not null             | stable key |
| step_name                | varchar(160) | not null             |            |
| step_order               | smallint     | not null             | CK >= 0    |
| status                   | varchar(32)  | not null / `pending` |            |
| owner_id                 | uuid         | null                 | user       |
| started_at, completed_at | timestamptz  | null                 | ordered    |
| blocking_reason          | text         | null                 |            |
| required_action          | text         | null                 |            |
| is_optional              | boolean      | not null / false     |            |
| created_at, updated_at   | timestamptz  | not null / `now()`   |            |

Constraints/indexes: UQ `(firm_id,return_id,step_order)` and `(firm_id,return_id,step_key)`; CK completion >= start; `(firm_id,owner_id,status)`.  
Deletion: hard-delete only while designing an unstarted workflow; preserve started/completed steps.

## Document management

### `documents`

Purpose: logical document classification, processing, and review state.

| Column                   | Type              | Null/default            | Key/notes                       |
| ------------------------ | ----------------- | ----------------------- | ------------------------------- |
| id                       | uuid              | not null / generated    | PK                              |
| firm_id                  | uuid              | not null                | tenant                          |
| client_id                | uuid              | null                    | tenant-safe FK clients          |
| primary_return_id        | uuid              | null                    | tenant-safe FK returns          |
| current_version_id       | uuid              | null                    | circular FK added after version |
| display_name             | varchar(255)      | not null                |                                 |
| document_type            | varchar(64)       | not null / `other`      |                                 |
| tax_year                 | smallint          | null                    | CK 1900-2100                    |
| processing_status        | varchar(32)       | not null / `pending`    |                                 |
| upload_source            | varchar(32)       | not null / `portal`     |                                 |
| uploaded_by              | uuid              | null                    | user/system                     |
| page_count               | integer           | not null / 0            | CK >= 0                         |
| duplicate_of_document_id | uuid              | null                    | same-firm document              |
| duplicate_metadata       | jsonb             | not null / `{}`         | matching method/score           |
| review_status            | varchar(32)       | not null / `unreviewed` |                                 |
| metadata                 | jsonb             | not null / `{}`         |                                 |
| created_at, updated_at   | timestamptz       | not null / `now()`      |                                 |
| deleted_at, deleted_by   | timestamptz, uuid | null                    |                                 |

Constraints/indexes: CK client or return context may both be null for firm-level intake; `(firm_id,client_id,tax_year) WHERE deleted_at IS NULL`; `(firm_id,primary_return_id)`; `(firm_id,document_type,processing_status) WHERE deleted_at IS NULL`; trigram display name.  
Deletion: soft-delete logical document; retain versions/evidence until governed purge.

### `document_versions`

Purpose: immutable metadata for each stored file version.

| Column            | Type         | Null/default         | Key/notes                |
| ----------------- | ------------ | -------------------- | ------------------------ |
| id                | uuid         | not null / generated | PK                       |
| firm_id           | uuid         | not null             | tenant                   |
| document_id       | uuid         | not null             | tenant-safe FK documents |
| version_number    | integer      | not null             | CK > 0                   |
| original_filename | varchar(512) | not null             |                          |
| mime_type         | varchar(150) | not null             |                          |
| file_size_bytes   | bigint       | not null             | CK >= 0                  |
| storage_key       | text         | not null             | opaque object path       |
| checksum_sha256   | char(64)     | not null             | duplicate/integrity      |
| uploaded_by       | uuid         | null                 | user/system              |
| created_at        | timestamptz  | not null / `now()`   |                          |

Constraints/indexes: UQ `(firm_id,document_id,version_number)`; UQ `(firm_id,storage_key)`; `(firm_id,checksum_sha256)`; `documents.current_version_id` plus trigger/service invariant ensures one current pointer.  
Deletion: immutable. Object purge is separately governed.

### `document_pages`

Purpose: page identity and dimensions for evidence overlays.

| Column                      | Type        | Null/default         | Key/notes                                |
| --------------------------- | ----------- | -------------------- | ---------------------------------------- |
| id                          | uuid        | not null / generated | PK                                       |
| firm_id                     | uuid        | not null             | tenant                                   |
| document_version_id         | uuid        | not null             | FK versions, cascade with governed purge |
| page_number                 | integer     | not null             | CK > 0                                   |
| width_pixels, height_pixels | integer     | null                 | CK > 0 when present                      |
| rotation_degrees            | smallint    | not null / 0         | CK in 0,90,180,270                       |
| text_storage_key            | text        | null                 | [Future] private derived artifact        |
| created_at                  | timestamptz | not null / `now()`   |                                          |

Constraints/indexes: UQ `(firm_id,document_version_id,page_number)`; direct index on version FK.  
Deletion: immutable child of version.

### `document_links`

Purpose: attaches one document to additional business objects.

| Column      | Type        | Null/default            | Key/notes                |
| ----------- | ----------- | ----------------------- | ------------------------ |
| id          | uuid        | not null / generated    | PK                       |
| firm_id     | uuid        | not null                | tenant                   |
| document_id | uuid        | not null                | FK documents             |
| entity_type | varchar(40) | not null                | constrained target type  |
| entity_id   | uuid        | not null                | service-validated target |
| link_type   | varchar(40) | not null / `supporting` |                          |
| created_by  | uuid        | null                    | user                     |
| created_at  | timestamptz | not null / `now()`      |                          |

Constraints/indexes: UQ `(firm_id,document_id,entity_type,entity_id,link_type)`; `(firm_id,entity_type,entity_id)`.  
Deletion: hard-delete link; document/history unaffected.

## AI-assisted processing

### `ai_processing_runs`

Purpose: provenance and lifecycle of simulated or real processing.

| Column                          | Type         | Null/default         | Key/notes                      |
| ------------------------------- | ------------ | -------------------- | ------------------------------ |
| id                              | uuid         | not null / generated | PK                             |
| firm_id                         | uuid         | not null             | tenant                         |
| return_id                       | uuid         | null                 | FK returns                     |
| document_id                     | uuid         | null                 | FK documents                   |
| document_version_id             | uuid         | null                 | FK immutable version           |
| processing_type                 | varchar(48)  | not null             | extraction/classification/etc. |
| provider_name, model_name       | varchar(100) | null                 | null for simulated/manual      |
| model_version                   | varchar(100) | null                 |                                |
| pipeline_version                | varchar(100) | not null             |                                |
| state                           | varchar(32)  | not null / `queued`  |                                |
| started_at, completed_at        | timestamptz  | null                 |                                |
| input_metadata, output_metadata | jsonb        | not null / `{}`      | redacted metadata              |
| error_code                      | varchar(80)  | null                 |                                |
| error_details                   | jsonb        | null                 | safe technical details         |
| token_usage, cost_metadata      | jsonb        | not null / `{}`      | [Future]                       |
| created_at                      | timestamptz  | not null / `now()`   |                                |

Constraints: at least return or document/version; version requires matching document; completion >= start; error details required for failed state.  
Indexes: `(firm_id,state,created_at)`; `(firm_id,document_version_id,processing_type)`; `(firm_id,return_id,state)`.  
Deletion: immutable after terminal state; retry creates a new run.

### `extracted_fields`

Purpose: original machine extraction and separate human correction.

| Column                | Type         | Null/default               | Key/notes                       |
| --------------------- | ------------ | -------------------------- | ------------------------------- |
| id                    | uuid         | not null / generated       | PK                              |
| firm_id               | uuid         | not null                   | tenant                          |
| processing_run_id     | uuid         | not null                   | FK runs                         |
| field_name            | varchar(160) | not null                   | machine key                     |
| field_label           | varchar(240) | null                       | display label                   |
| extracted_value       | text         | null                       | immutable original              |
| normalized_value      | jsonb        | null                       | typed normalized representation |
| value_type            | varchar(32)  | not null / `text`          |                                 |
| confidence_score      | numeric(5,4) | null                       | CK 0-1                          |
| validation_result     | varchar(32)  | not null / `not_validated` |                                 |
| human_review_status   | varchar(32)  | not null / `pending`       |                                 |
| human_corrected_value | text         | null                       | separate correction             |
| reasoning_summary     | text         | null                       | safe concise explanation        |
| reviewed_by           | uuid         | null                       | user                            |
| reviewed_at           | timestamptz  | null                       |                                 |
| created_at            | timestamptz  | not null / `now()`         |                                 |

Constraints/indexes: CK reviewer/time paired; `(firm_id,processing_run_id,field_name)`; partial `(firm_id,confidence_score) WHERE human_review_status='pending'`.  
Deletion: immutable original; correction may update with audit log.

### `extraction_evidence`

Purpose: one or more exact source regions supporting an extracted field.

| Column                  | Type         | Null/default         | Key/notes                        |
| ----------------------- | ------------ | -------------------- | -------------------------------- |
| id                      | uuid         | not null / generated | PK                               |
| firm_id                 | uuid         | not null             | tenant                           |
| extracted_field_id      | uuid         | not null             | FK fields                        |
| document_version_id     | uuid         | not null             | FK versions                      |
| document_page_id        | uuid         | not null             | FK pages                         |
| source_text             | text         | null                 | quoted source, access-controlled |
| extraction_method       | varchar(48)  | not null             |                                  |
| bbox_x, bbox_y          | numeric(7,6) | null                 | normalized 0-1                   |
| bbox_width, bbox_height | numeric(7,6) | null                 | normalized 0-1                   |
| evidence_order          | smallint     | not null / 0         |                                  |
| created_at              | timestamptz  | not null / `now()`   |                                  |

Constraints: bbox values all null or all present; each 0-1; `x+width <= 1`, `y+height <= 1`; page belongs to version.  
Indexes: `(firm_id,extracted_field_id,evidence_order)`; `(firm_id,document_page_id)`.  
Deletion: immutable evidence.

### `ai_recommendations`

Purpose: explainable, reviewable AI suggestions.

| Column               | Type          | Null/default                | Key/notes                     |
| -------------------- | ------------- | --------------------------- | ----------------------------- |
| id                   | uuid          | not null / generated        | PK                            |
| firm_id              | uuid          | not null                    | tenant                        |
| processing_run_id    | uuid          | not null                    | FK runs                       |
| return_id            | uuid          | not null                    | FK returns                    |
| document_id          | uuid          | null                        | FK documents                  |
| extracted_field_id   | uuid          | null                        | FK fields                     |
| category             | varchar(64)   | not null                    |                               |
| title                | varchar(240)  | not null                    |                               |
| summary              | text          | not null                    |                               |
| detailed_explanation | text          | null                        |                               |
| confidence_score     | numeric(5,4)  | null                        | CK 0-1                        |
| risk_level           | varchar(16)   | not null / `medium`         |                               |
| status               | varchar(32)   | not null / `pending_review` |                               |
| suggested_action     | text          | null                        |                               |
| potential_tax_impact | numeric(18,2) | null                        |                               |
| impact_currency      | char(3)       | null                        | paired with impact            |
| generation_metadata  | jsonb         | not null / `{}`             | versions, redacted parameters |
| created_at           | timestamptz   | not null / `now()`          |                               |

Constraints/indexes: CK impact/currency paired; `(firm_id,return_id,status,risk_level)`; partial `(firm_id,confidence_score) WHERE status='pending_review'`; `(firm_id,document_id)`.  
Deletion: immutable original; status changes only through review service/actions.

### `recommendation_evidence`

Purpose: ordered evidence supporting a recommendation.

| Column             | Type        | Null/default         | Key/notes          |
| ------------------ | ----------- | -------------------- | ------------------ |
| id                 | uuid        | not null / generated | PK                 |
| firm_id            | uuid        | not null             | tenant             |
| recommendation_id  | uuid        | not null             | FK recommendations |
| extracted_field_id | uuid        | null                 | FK fields          |
| document_page_id   | uuid        | null                 | FK pages           |
| evidence_type      | varchar(32) | not null             |                    |
| excerpt            | text        | null                 |                    |
| rationale          | text        | null                 |                    |
| evidence_order     | smallint    | not null / 0         |                    |
| created_at         | timestamptz | not null / `now()`   |                    |

Constraints: at least extracted field, page, or rationale; UQ `(firm_id,recommendation_id,evidence_order)`.  
Indexes: recommendation order; page lookup.  
Deletion: immutable.

### `ai_review_actions`

Purpose: append-only human decisions and state transitions.

| Column                    | Type        | Null/default         | Key/notes                                  |
| ------------------------- | ----------- | -------------------- | ------------------------------------------ |
| id                        | uuid        | not null / generated | PK                                         |
| firm_id                   | uuid        | not null             | tenant                                     |
| recommendation_id         | uuid        | not null             | FK recommendations                         |
| reviewer_id               | uuid        | not null             | FK users                                   |
| action                    | varchar(24) | not null             | accepted/rejected/edited/deferred/reopened |
| previous_status           | varchar(32) | not null             |                                            |
| new_status                | varchar(32) | not null             |                                            |
| previous_state, new_state | jsonb       | not null / `{}`      | changed reviewable fields only             |
| reviewer_note             | text        | null                 |                                            |
| created_at                | timestamptz | not null / `now()`   | decision time                              |

Constraints: previous != new except edited; transition matrix enforced by service and a conservative CK; `(firm_id,recommendation_id,created_at)`.  
Deletion: immutable.

## Workflow and tasks

### `tasks`

Purpose: assignable, prioritizable human work.

| Column                            | Type              | Null/default         | Key/notes               |
| --------------------------------- | ----------------- | -------------------- | ----------------------- |
| id                                | uuid              | not null / generated | PK                      |
| firm_id                           | uuid              | not null             | tenant                  |
| client_id, return_id, document_id | uuid              | null                 | tenant-safe context FKs |
| recommendation_id                 | uuid              | null                 | AI context FK           |
| parent_task_id                    | uuid              | null                 | same-firm self FK       |
| title                             | varchar(240)      | not null             |                         |
| description                       | text              | null                 |                         |
| task_type                         | varchar(48)       | not null / `general` |                         |
| status                            | varchar(32)       | not null / `open`    |                         |
| priority                          | varchar(16)       | not null / `normal`  |                         |
| created_by                        | uuid              | not null             | user                    |
| assignee_id                       | uuid              | null                 | user                    |
| due_at, completed_at              | timestamptz       | null                 |                         |
| is_blocking                       | boolean           | not null / false     |                         |
| blocking_reason                   | text              | null                 |                         |
| metadata                          | jsonb             | not null / `{}`      |                         |
| created_at, updated_at            | timestamptz       | not null / `now()`   |                         |
| updated_by                        | uuid              | null                 |                         |
| deleted_at, deleted_by            | timestamptz, uuid | null                 |                         |

Constraints: no self-parent; completed status/time paired; blocking reason required if blocked; context recommended but firm-wide tasks allowed.  
Indexes: `(firm_id,assignee_id,status,due_at) WHERE deleted_at IS NULL`; `(firm_id,status,priority,due_at)`; partial overdue active tasks; return/document/recommendation FKs.  
Deletion: soft-delete.

### `task_comments`

Purpose: work discussion/history attached to a task.

| Column      | Type        | Null/default         | Key/notes   |
| ----------- | ----------- | -------------------- | ----------- |
| id          | uuid        | not null / generated | PK          |
| firm_id     | uuid        | not null             | tenant      |
| task_id     | uuid        | not null             | FK tasks    |
| author_id   | uuid        | not null             | FK users    |
| body        | text        | not null             | CK nonblank |
| is_internal | boolean     | not null / true      |             |
| created_at  | timestamptz | not null / `now()`   |             |
| edited_at   | timestamptz | null                 |             |

Indexes: `(firm_id,task_id,created_at)`; author index only if moderation query exists.  
Deletion: no ordinary delete; redact through audited administrative workflow if required.

## Collaboration

### `conversations`

Purpose: contextual communication thread for one client.

| Column                          | Type              | Null/default         | Key/notes        |
| ------------------------------- | ----------------- | -------------------- | ---------------- |
| id                              | uuid              | not null / generated | PK               |
| firm_id                         | uuid              | not null             | tenant           |
| client_id                       | uuid              | not null             | FK clients       |
| return_id, document_id, task_id | uuid              | null                 | optional context |
| subject                         | varchar(240)      | not null             |                  |
| status                          | varchar(24)       | not null / `open`    |                  |
| created_by                      | uuid              | not null             | user             |
| created_at, updated_at          | timestamptz       | not null / `now()`   |                  |
| deleted_at, deleted_by          | timestamptz, uuid | null                 |                  |

Indexes: `(firm_id,client_id,updated_at DESC) WHERE deleted_at IS NULL`; return/document/task indexes; active status.  
Deletion: soft-delete.

### `conversation_participants`

Purpose: thread membership and per-user read state.

| Column           | Type        | Null/default         | Key/notes        |
| ---------------- | ----------- | -------------------- | ---------------- |
| id               | uuid        | not null / generated | PK               |
| firm_id          | uuid        | not null             | tenant           |
| conversation_id  | uuid        | not null             | FK conversations |
| user_id          | uuid        | not null             | FK users         |
| participant_role | varchar(32) | not null             |                  |
| joined_at        | timestamptz | not null / `now()`   |                  |
| left_at          | timestamptz | null                 |                  |
| last_read_at     | timestamptz | null                 |                  |

Constraints/indexes: UQ `(firm_id,conversation_id,user_id)`; `(firm_id,user_id,left_at)`; CK left >= joined.  
Deletion: update `left_at`; retain history.

### `messages`

Purpose: client-visible communication and internal firm notes.

| Column                 | Type              | Null/default                | Key/notes                 |
| ---------------------- | ----------------- | --------------------------- | ------------------------- |
| id                     | uuid              | not null / generated        | PK                        |
| firm_id                | uuid              | not null                    | tenant                    |
| conversation_id        | uuid              | not null                    | FK conversations          |
| author_id              | uuid              | not null                    | FK users                  |
| reply_to_id            | uuid              | null                        | same-conversation message |
| body                   | text              | not null                    | CK nonblank               |
| message_type           | varchar(24)       | not null / `text`           |                           |
| visibility             | varchar(24)       | not null / `client_visible` | internal/client           |
| mentions               | jsonb             | not null / `[]`             | user IDs/display hints    |
| created_at             | timestamptz       | not null / `now()`          |                           |
| edited_at              | timestamptz       | null                        |                           |
| deleted_at, deleted_by | timestamptz, uuid | null                        |                           |

Constraints: reply must share conversation; internal visibility never returned to clients.  
Indexes: `(firm_id,conversation_id,created_at)`; partial unread query uses participant last-read; GIN generated `tsvector` over body for authorized search; `(firm_id,author_id,created_at)`.  
Deletion: soft-delete with tombstone in UI; audit material edit/delete.

### `message_attachments`

Purpose: links messages to immutable document versions.

| Column              | Type        | Null/default         | Key/notes   |
| ------------------- | ----------- | -------------------- | ----------- |
| id                  | uuid        | not null / generated | PK          |
| firm_id             | uuid        | not null             | tenant      |
| message_id          | uuid        | not null             | FK messages |
| document_version_id | uuid        | not null             | FK versions |
| created_by          | uuid        | not null             | user        |
| created_at          | timestamptz | not null / `now()`   |             |

Constraints/indexes: UQ `(firm_id,message_id,document_version_id)`; version index.  
Deletion: hard-delete link only if message edit rules permit; file remains.

## Notifications and activity

### `notifications`

Purpose: per-recipient delivery/read record for business events.

| Column          | Type         | Null/default         | Key/notes          |
| --------------- | ------------ | -------------------- | ------------------ |
| id              | uuid         | not null / generated | PK                 |
| firm_id         | uuid         | not null             | tenant             |
| recipient_id    | uuid         | not null             | FK users           |
| event_type      | varchar(64)  | not null             |                    |
| title           | varchar(240) | not null             | safe summary       |
| body            | text         | null                 | safe summary       |
| entity_type     | varchar(40)  | null                 | polymorphic target |
| entity_id       | uuid         | null                 | paired with type   |
| channel         | varchar(24)  | not null / `in_app`  |                    |
| idempotency_key | varchar(160) | null                 |                    |
| read_at         | timestamptz  | null                 |                    |
| delivered_at    | timestamptz  | null                 |                    |
| created_at      | timestamptz  | not null / `now()`   |                    |

Constraints/indexes: type/id paired; partial UQ `(firm_id,recipient_id,idempotency_key) WHERE idempotency_key IS NOT NULL`; `(firm_id,recipient_id,read_at,created_at DESC)` supports unread panel.  
Deletion: hard-delete per retention after referenced truth remains available.

### `timeline_events`

Purpose: append-only, human-readable activity feed.

| Column                                | Type         | Null/default         | Key/notes            |
| ------------------------------------- | ------------ | -------------------- | -------------------- |
| id                                    | uuid         | not null / generated | PK                   |
| firm_id                               | uuid         | not null             | tenant               |
| actor_id                              | uuid         | null                 | user/system          |
| event_type                            | varchar(64)  | not null             |                      |
| entity_type                           | varchar(40)  | not null             |                      |
| entity_id                             | uuid         | not null             |                      |
| client_id, return_id                  | uuid         | null                 | direct feed scopes   |
| document_id, task_id, conversation_id | uuid         | null                 | direct scopes        |
| summary                               | varchar(320) | not null             | redacted             |
| event_metadata                        | jsonb        | not null / `{}`      | presentation context |
| occurred_at                           | timestamptz  | not null / `now()`   |                      |

Indexes: `(firm_id,occurred_at DESC)`; `(firm_id,return_id,occurred_at DESC)`; client/document/task equivalents as demanded.  
Deletion: immutable; retention/purge policy only.

### `audit_logs`

Purpose: append-only forensic record of material business changes.

| Column         | Type        | Null/default         | Key/notes                             |
| -------------- | ----------- | -------------------- | ------------------------------------- |
| id             | uuid        | not null / generated | PK                                    |
| firm_id        | uuid        | not null             | tenant                                |
| actor_id       | uuid        | null                 | user/system                           |
| action         | varchar(64) | not null             |                                       |
| entity_type    | varchar(40) | not null             |                                       |
| entity_id      | uuid        | not null             |                                       |
| changed_fields | jsonb       | not null / `{}`      | names/redacted values                 |
| request_id     | uuid        | null                 |                                       |
| source         | varchar(32) | not null / `api`     |                                       |
| ip_hash        | char(64)    | null                 | [Future], never raw IP if unnecessary |
| occurred_at    | timestamptz | not null / `now()`   |                                       |

Indexes: `(firm_id,entity_type,entity_id,occurred_at DESC)`; `(firm_id,actor_id,occurred_at DESC)`; request ID.  
Deletion: immutable; tightly restricted access and governed retention.

## Onboarding

### `onboarding_sessions`

Purpose: resumable onboarding for a client/tax year and optional return.

| Column                   | Type        | Null/default             | Key/notes    |
| ------------------------ | ----------- | ------------------------ | ------------ |
| id                       | uuid        | not null / generated     | PK           |
| firm_id                  | uuid        | not null                 | tenant       |
| client_id                | uuid        | not null                 | FK clients   |
| return_id                | uuid        | null                     | FK returns   |
| tax_year                 | smallint    | not null                 | CK 1900-2100 |
| status                   | varchar(32) | not null / `not_started` |              |
| current_step_key         | varchar(80) | null                     |              |
| completion_percentage    | smallint    | not null / 0             | CK 0-100     |
| started_at, completed_at | timestamptz | null                     |              |
| saved_at                 | timestamptz | null                     |              |
| created_at, updated_at   | timestamptz | not null / `now()`       |              |

Constraints/indexes: partial UQ `(firm_id,client_id,tax_year,return_id) WHERE status NOT IN ('cancelled','superseded')`; completion/date consistency; `(firm_id,client_id,status)`.  
Deletion: retain and supersede/cancel; no soft delete.

### `questionnaire_sections`

Purpose: ordered dynamic section within an onboarding session.

| Column                 | Type         | Null/default         | Key/notes       |
| ---------------------- | ------------ | -------------------- | --------------- |
| id                     | uuid         | not null / generated | PK              |
| firm_id                | uuid         | not null             | tenant          |
| onboarding_session_id  | uuid         | not null             | FK sessions     |
| section_key            | varchar(80)  | not null             |                 |
| title                  | varchar(200) | not null             |                 |
| description            | text         | null                 |                 |
| section_order          | smallint     | not null             | CK >= 0         |
| visibility_rules       | jsonb        | not null / `{}`      | conditional DSL |
| created_at, updated_at | timestamptz  | not null / `now()`   |                 |

Constraints: UQ session/key and session/order; index on session/order.  
Deletion: hard-delete only before answers; otherwise version/supersede session.

### `questionnaire_questions`

Purpose: queryable question definition with flexible conditions/options.

| Column                 | Type         | Null/default         | Key/notes             |
| ---------------------- | ------------ | -------------------- | --------------------- |
| id                     | uuid         | not null / generated | PK                    |
| firm_id                | uuid         | not null             | tenant                |
| section_id             | uuid         | not null             | FK sections           |
| question_key           | varchar(100) | not null             |                       |
| prompt                 | text         | not null             |                       |
| help_text              | text         | null                 |                       |
| answer_type            | varchar(32)  | not null             |                       |
| is_required            | boolean      | not null / false     |                       |
| question_order         | smallint     | not null             | CK >= 0               |
| options                | jsonb        | not null / `[]`      | select choices/config |
| conditional_rules      | jsonb        | not null / `{}`      | rule DSL              |
| created_at, updated_at | timestamptz  | not null / `now()`   |                       |

Constraints: UQ section/key and section/order; GIN on rules only if administrative querying requires it.  
Deletion: definition changes version/supersede active onboarding, not mutate answered prompts.

### `questionnaire_answers`

Purpose: queryable client response and separate CPA review state.

| Column                 | Type          | Null/default              | Key/notes                    |
| ---------------------- | ------------- | ------------------------- | ---------------------------- |
| id                     | uuid          | not null / generated      | PK                           |
| firm_id                | uuid          | not null                  | tenant                       |
| onboarding_session_id  | uuid          | not null                  | FK sessions                  |
| question_id            | uuid          | not null                  | FK questions                 |
| answered_by            | uuid          | not null                  | user                         |
| value_text             | text          | null                      | text/string                  |
| value_number           | numeric(20,4) | null                      | numeric/currency             |
| value_boolean          | boolean       | null                      |                              |
| value_date             | date          | null                      |                              |
| value_json             | jsonb         | null                      | multi-select/structured only |
| review_status          | varchar(32)   | not null / `not_reviewed` |                              |
| reviewed_by            | uuid          | null                      | user                         |
| reviewed_at            | timestamptz   | null                      |                              |
| reviewer_note          | text          | null                      |                              |
| created_at, updated_at | timestamptz   | not null / `now()`        |                              |

Constraints: UQ `(firm_id,onboarding_session_id,question_id)` for current answer; exactly one value column non-null unless explicit unanswered state; reviewer/time paired.  
Indexes: session and question; partial `(firm_id,review_status) WHERE review_status IN ('needs_review','flagged')`.  
Deletion: do not delete ordinary answers; update with audit history or add a future answer-revision table if revision-level replay becomes required.

## Enum catalog

All entries below are **string-backed application enums** stored in `varchar` with database check constraints unless marked otherwise. This provides MVP evolution without PostgreSQL enum migration friction.

| Enum                       | Values                                                                                                                                                                                                                                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| firm_status                | `active`, `suspended`, `closed`                                                                                                                                                                                                                                                                                    |
| user_status                | `invited`, `active`, `disabled`                                                                                                                                                                                                                                                                                    |
| role_code                  | `firm_admin`, `manager`, `cpa`, `reviewer`, `preparer`, `client`                                                                                                                                                                                                                                                   |
| client_type                | `individual`, `organization`                                                                                                                                                                                                                                                                                       |
| client_status              | `prospect`, `active`, `inactive`, `archived`                                                                                                                                                                                                                                                                       |
| return_type                | `individual`, `business`, `partnership`, `corporation`, `s_corporation`, `trust`, `nonprofit`                                                                                                                                                                                                                      |
| return_status              | `draft`, `onboarding`, `waiting_for_client`, `documents_received`, `ai_processing`, `preparation`, `ready_for_review`, `cpa_review`, `manager_review`, `ready_to_file`, `filed`, `accepted`, `rejected`, `amended`, `completed`, `archived`                                                                        |
| priority                   | `low`, `normal`, `high`, `urgent`                                                                                                                                                                                                                                                                                  |
| assignment_role            | `preparer`, `reviewer`, `cpa`, `manager`, `support`                                                                                                                                                                                                                                                                |
| workflow_step_status       | `pending`, `ready`, `in_progress`, `blocked`, `completed`, `skipped`                                                                                                                                                                                                                                               |
| document_type              | `w_2`, `1099_int`, `1099_div`, `1099_nec`, `1099_misc`, `1098`, `schedule_c_support`, `schedule_e_support`, `k_1`, `bank_statement`, `brokerage_statement`, `business_expense_receipt`, `property_tax_statement`, `medical_expense_summary`, `donation_receipt`, `identity_document`, `prior_year_return`, `other` |
| document_processing_status | `pending`, `queued`, `processing`, `processed`, `failed`                                                                                                                                                                                                                                                           |
| document_review_status     | `unreviewed`, `needs_review`, `verified`, `rejected`                                                                                                                                                                                                                                                               |
| upload_source              | `client_portal`, `staff_upload`, `email_import`, `integration`, `system`                                                                                                                                                                                                                                           |
| ai_run_state               | `queued`, `running`, `completed`, `failed`, `cancelled`                                                                                                                                                                                                                                                            |
| value_type                 | `text`, `integer`, `decimal`, `currency`, `date`, `boolean`, `identifier`, `json`                                                                                                                                                                                                                                  |
| validation_result          | `not_validated`, `valid`, `invalid`, `warning`                                                                                                                                                                                                                                                                     |
| human_review_status        | `pending`, `verified`, `corrected`, `rejected`, `not_required`                                                                                                                                                                                                                                                     |
| recommendation_status      | `pending_review`, `accepted`, `rejected`, `edited`, `deferred`, `reopened`, `superseded`                                                                                                                                                                                                                           |
| ai_review_action           | `accepted`, `rejected`, `edited`, `deferred`, `reopened`                                                                                                                                                                                                                                                           |
| risk_level                 | `low`, `medium`, `high`, `critical`                                                                                                                                                                                                                                                                                |
| task_status                | `open`, `in_progress`, `blocked`, `awaiting_client`, `awaiting_review`, `completed`, `cancelled`                                                                                                                                                                                                                   |
| conversation_status        | `open`, `resolved`, `archived`                                                                                                                                                                                                                                                                                     |
| message_visibility         | `client_visible`, `internal`                                                                                                                                                                                                                                                                                       |
| message_type               | `text`, `request`, `system_event`                                                                                                                                                                                                                                                                                  |
| notification_channel       | `in_app`, `email`                                                                                                                                                                                                                                                                                                  |
| onboarding_status          | `not_started`, `in_progress`, `submitted`, `under_review`, `completed`, `cancelled`, `superseded`                                                                                                                                                                                                                  |
| answer_type                | `short_text`, `long_text`, `integer`, `decimal`, `currency`, `boolean`, `date`, `single_select`, `multi_select`, `document_reference`                                                                                                                                                                              |
| answer_review_status       | `not_reviewed`, `needs_review`, `approved`, `flagged`                                                                                                                                                                                                                                                              |
| entity_type                | constrained catalog of supported aggregate names; application enum, not a user-managed lookup                                                                                                                                                                                                                      |

`roles` is a **lookup table** because roles have names/descriptions and may later acquire permission associations. Filing jurisdictions may become a lookup table when jurisdiction-specific attributes are required.

## Index strategy summary

| Index pattern                                                | Query supported                                   |
| ------------------------------------------------------------ | ------------------------------------------------- |
| `(firm_id, current_status, priority)` on active returns      | work requiring attention and status counts        |
| partial active-return deadline index                         | approaching deadlines                             |
| `(firm_id, assigned_preparer_id, current_status)`            | preparer workload                                 |
| `(firm_id, assigned_reviewer_id, current_status)`            | review queue/workload                             |
| `(firm_id, display_name gin_trgm_ops)` clients/documents     | typo-tolerant global search                       |
| `(firm_id, document_type, processing_status)`                | document work queue                               |
| partial confidence indexes                                   | low-confidence extraction/pending recommendations |
| `(firm_id, assignee_id, status, due_at)` active tasks        | personal queue and overdue tasks                  |
| `(firm_id, conversation_id, created_at)` messages            | thread pagination and unread comparison           |
| `(firm_id, recipient_id, read_at, created_at)` notifications | notification center unread filter                 |
| `(firm_id, return_id, occurred_at DESC)` timeline            | return activity                                   |
| `(firm_id, entity_type, entity_id, occurred_at DESC)` audit  | entity change history                             |
| partial indexes with `deleted_at IS NULL`                    | default active-record queries                     |

Foreign-key columns receive indexes when the parent-to-child lookup is expected. Do not index metadata JSONB or low-cardinality booleans without a measured query.

## Search design

1. Add stored/generated `tsvector` columns for long text where useful (`messages.body`, `tasks.title/description`, `ai_recommendations.title/summary`).
2. Use GIN indexes on those vectors and trigram indexes for client names and document filenames/display names.
3. Query each entity with `firm_id` and role/client visibility filters first.
4. Combine typed result projections with `UNION ALL`; normalize rank and cap results by category.
5. Never expose internal messages or inaccessible client objects through snippets or counts.

A future search service can consume transactional outbox events and index the same UUIDs. Authorization remains source-of-truth application logic and must be applied before returning results.

## Tenant integrity and constraints

- Every tenant aggregate has `firm_id NOT NULL`.
- Use `UNIQUE (firm_id,id)` plus composite FKs to prevent cross-firm references for high-risk relationships.
- Polymorphic event/link targets are validated in services and covered by cross-firm tests; core workflows use explicit FKs.
- Client users are filtered by both firm and client.
- PostgreSQL RLS is a future defense-in-depth layer, not an MVP dependency.

## Dashboard query support

No dashboard table is proposed. Indexed current-state columns answer operational questions, while immutable histories provide drill-down:

- attention/deadlines: `tax_returns`;
- waiting on client: return status plus active tasks;
- AI review: `extracted_fields`, `ai_recommendations`;
- overdue work: `tasks`;
- unread communication: participant `last_read_at` and message timestamps;
- workload: active assignments and convenience owner columns;
- recent activity: `timeline_events`.

If volumes later make grouped queries expensive, measured materialized views can be refreshed incrementally or from a transactional outbox.

## Retention and privacy considerations

- Database and object-storage credentials use least privilege.
- Connections require TLS in production; provider storage/database encryption at rest is enabled.
- Logs and audit metadata exclude SSNs, document contents, full financial values, prompts with taxpayer data, and signed URLs.
- Object storage uses opaque keys and short-lived signed access.
- Retention is configurable by record class; immutable does not mean retained forever.
- Future legal-hold, deletion, export, and purge workflows must coordinate database rows, search projections, derived artifacts, backups, and object storage.
- This assessment architecture is not a representation of legal or regulatory compliance.
