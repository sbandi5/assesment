# Ledgerly REST API Specification

Status: normative, implementation-ready contract  
Base path: `/api/v1`  
Data model authority: `domain-model.md` and `database-design.md`

## 1. Contract rules

All endpoints return JSON in the envelope defined in `OPENAPI_GUIDELINES.md`, except 204, 304, and
private-storage binary transfer. All data is scoped to the authenticated actor's selected firm.
Resource IDs are UUIDs. Deleted resources behave as absent unless a documented restore operation is
added in a later contract.

Authentication is required unless an endpoint is marked `Public`. Roles are:
`firm_admin`, `manager`, `cpa`, `reviewer`, `preparer`, and `client`.

Role abbreviations used below:

- **Staff**: firm_admin, manager, cpa, reviewer, or preparer.
- **Lead**: firm_admin, manager, or cpa.
- **Review**: firm_admin, manager, cpa, or reviewer.
- **Client**: client role, limited to its associated client and client-visible records.
- **Self**: the current user.

Every protected endpoint may also return 401, 403, 429, or 500. Every `{id}` lookup may return 404.
Those common statuses are not repeated in every row. Writes may return 409 for stale `If-Match`,
duplicate idempotency keys, uniqueness, or invalid current state. Request validation returns 422.

## 2. Shared request behavior

List endpoints accept `page=1`, `page_size=25`, and their documented filters. All accept an
allowlisted `sort`; default is `-updated_at` for mutable aggregates and `-created_at`/event time for
immutable feeds. `q` performs scoped text search where listed. Page size is 1–100.

Common filter semantics:

| Parameter | Type and validation |
| --- | --- |
| `status` | Repeatable enum; OR within the field |
| `priority` | Repeatable enum |
| `tax_year` | Integer 1900–2100 |
| `assignee_id` | UUID; user must belong to selected firm |
| `document_type` | Repeatable documented enum |
| `confidence_min`, `confidence_max` | Decimal strings 0–1; min ≤ max |
| `workflow_step` | Stable step key, 1–80 chars |
| `due_from`, `due_to` | UTC date-time; from ≤ to |
| `created_from`, `created_to` | UTC date-time; from ≤ to |

IDs supplied in bodies must resolve inside the selected firm. Cross-firm IDs return 404, not 403.
Clients cannot select another `client_id`. Blank strings are invalid unless explicitly allowed.

## 3. Shared schemas

These names are component schema names used by the endpoint tables. Detail schemas include `id`,
the documented database fields, and relevant read-only audit timestamps. List schemas are compact
projections. `firm_id`, deletion markers, storage keys, and sensitive internal metadata are not
returned to clients.

| Schema | Required request fields / response shape |
| --- | --- |
| `LoginRequest` | `provider_token` string; optional `firm_id` UUID |
| `Session` | actor `UserSummary`, selected `FirmSummary`, roles, `access_token`, `expires_at` |
| `UserCreate` | `email`, `display_name`, `role_codes[]`; optional `client_id`, `locale` |
| `UserPatch` | optional `display_name`, `status`, `locale`, `client_id` |
| `RoleAssignment` | `role_codes[]`, unique, nonempty, valid catalog values |
| `FirmPatch` | optional `name`, `timezone`, `status`, constrained `settings` |
| `ClientCreate` | `client_code`, `client_type`, `display_name`; optional `legal_name`, `status`, `metadata` |
| `ClientPatch` | mutable subset of `ClientCreate`; client code conflicts return 409 |
| `ContactCreate` | `name`, at least one of `email`/`phone`; optional `relationship`, `is_primary`, `preferred_channel` |
| `ReturnCreate` | `client_id`, `tax_year`, `return_type`; optional jurisdiction, amendment, priority, deadlines, owners |
| `ReturnPatch` | priority, owners, deadline, progress, blocking reason, next action, metadata; status uses transition endpoint |
| `StatusTransition` | `to_status`; optional `reason`; transition must be legal from current status |
| `AssignmentCreate` | `user_id`, `assignment_role`; optional `assigned_at` |
| `WorkflowStepPatch` | optional `status`, `owner_id`, start/completion times, blocking/action fields, `is_optional` |
| `DocumentCreate` | `display_name`; optional client/return, type, tax year, upload source, metadata |
| `UploadInit` | `filename`, allowed `mime_type`, positive `file_size_bytes`, 64-char lowercase SHA-256 |
| `UploadComplete` | `file_size_bytes`, `checksum_sha256`; must match initialization/object metadata |
| `DocumentPatch` | classification, display name, client/return links, review status, metadata; version bytes immutable |
| `ProcessingRunCreate` | at least one return/document/version ID, `processing_type`, `pipeline_version`; simulated only in v1 |
| `ExtractedFieldPatch` | `human_review_status`; optional `human_corrected_value`; original fields immutable |
| `RecommendationDecision` | optional note for accept/defer/reopen; nonblank note required for reject |
| `RecommendationEdit` | `title`, `summary`, optional explanation/action/impact, required `reviewer_note`; original remains immutable |
| `TaskCreate` | `title`, `created_by` inferred; optional context IDs, parent, description, type, status, priority, assignee, due, blocking |
| `TaskPatch` | mutable task fields; completed status and `completed_at` must be paired |
| `TaskCommentCreate` | nonblank `body`; `is_internal` defaults true and clients cannot set true |
| `ConversationCreate` | `client_id`, `subject`, `participant_ids[]`; optional return/document/task context |
| `MessageCreate` | nonblank `body`; optional `reply_to_id`, visibility, mentions, document version IDs |
| `NotificationPatch` | `read_at`, normally set through mark-read actions |
| `OnboardingCreate` | `client_id`, `tax_year`; optional `return_id`; one active matching session |
| `SectionCreate` | `section_key`, `title`, nonnegative `section_order`; optional description/rules |
| `QuestionCreate` | key, prompt, `answer_type`, order; optional help, required flag, options, rules |
| `AnswerUpsert` | `question_id` and exactly one typed value matching question type |

Resource response components are `Firm`, `User`, `Role`, `Client`, `ClientContact`, `TaxReturn`,
`ReturnAssignment`, `ReturnStatusHistory`, `ReturnWorkflowStep`, `Document`, `DocumentVersion`,
`DocumentPage`, `AIProcessingRun`, `ExtractedField`, `ExtractionEvidence`, `AIRecommendation`,
`RecommendationEvidence`, `AIReviewAction`, `Task`, `TaskComment`, `Conversation`,
`ConversationParticipant`, `Message`, `MessageAttachment`, `Notification`, `TimelineEvent`,
`OnboardingSession`, `QuestionnaireSection`, `QuestionnaireQuestion`, and `QuestionnaireAnswer`.
Their fields and enum values match `database-design.md` exactly.

Success examples use `{"success":true,"data":<Response>,"meta":{...},"errors":[]}`. Concrete
examples for major workflows are in `API_EXAMPLES.md`.

## 4. Endpoint contract

In the tables, **Request** means body schema plus listed query parameters; `—` means no body.
**Response** names `data`. **Validation** lists operation-specific 422/400 cases. **Codes** omit the
common statuses declared above.

### Authentication

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `POST /auth/session` | Exchange external provider assertion; Public | `LoginRequest` | `Session` | token required; valid UUID | Valid provider assertion and active firm membership | 200, 401, 422, 429 |
| `POST /auth/refresh` | Rotate session; refresh token | —; refresh cookie/header | `Session` | one refresh credential | Active membership | 200, 401, 409, 429 |
| `POST /auth/logout` | Revoke current session; authenticated | — | `null` | — | Self | 204 |
| `GET /auth/me` | Current actor/context | — | `Session` without tokens | — | Self | 200 |

### Firms

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /firms/current` | Selected firm profile | — | `Firm` | — | Any member; client sees safe fields | 200 |
| `PATCH /firms/current` | Update firm | `FirmPatch` | `Firm` | IANA timezone; settings ≤32 KB | firm_admin | 200, 409, 422 |
| `GET /firms/current/statistics` | Membership and workload counts | optional `tax_year` | `FirmStatistics` | tax year range | Lead | 200, 422 |

### Users

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /users` | List firm users | filters `status,role_code,client_id,q`; paging | `UserSummary[]` | enum/UUID/q bounds | Lead; Staff may list active assignees with reduced fields | 200, 422 |
| `POST /users` | Invite identity | `UserCreate` | `User` | tenant-unique email; valid roles/client | firm_admin | 201, 409, 422 |
| `GET /users/{id}` | User detail | — | `User` | UUID | Self or Lead; Staff sees safe colleague profile | 200 |
| `PATCH /users/{id}` | Update user | `UserPatch` + `If-Match` | `User` | valid status/client | Self for name/locale; firm_admin otherwise | 200, 409, 422 |
| `DELETE /users/{id}` | Soft-disable/delete | `If-Match` | — | cannot delete final active admin or self without replacement | firm_admin | 204, 409 |
| `PUT /users/{id}/roles` | Replace role membership | `RoleAssignment` + `If-Match` | `Role[]` | role catalog; final-admin rule | firm_admin | 200, 409, 422 |

### Roles

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /roles` | List role catalog | — | `Role[]` | — | Staff; clients see own assigned roles via `/auth/me` | 200 |
| `GET /roles/{id}` | Role detail/members count | — | `Role` | UUID | Lead | 200 |
| `GET /roles/{id}/users` | Paginated members | paging, `status` | `UserSummary[]` | status enum | Lead | 200, 422 |

System roles are read-only in v1; there are no role create, patch, or delete endpoints.

### Clients

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /clients` | List/search clients | `status,client_type,q`; paging/sort | `ClientSummary[]`; see examples | enums/q/sort | Staff; Client only own via detail | 200, 422 |
| `POST /clients` | Create client | `ClientCreate` | `Client`; see examples | unique code, bounded metadata | Staff | 201, 409, 422 |
| `GET /clients/{id}` | Client with primary contact/counts | — | `Client` | UUID | Staff or owning Client | 200 |
| `PATCH /clients/{id}` | Partial update | `ClientPatch` + `If-Match` | `Client` | enum/code/metadata | Staff | 200, 409, 422 |
| `DELETE /clients/{id}` | Soft delete | `If-Match` | — | cannot delete with nonterminal active return unless override future contract | Lead | 204, 409 |
| `GET /clients/{id}/summary` | Return/document/task/onboarding snapshot | optional `tax_year` | `ClientSummaryDetail` | tax year | Staff or owning Client, visibility-filtered | 200, 422 |

### Client Contacts

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /clients/{client_id}/contacts` | List contacts | paging | `ClientContact[]` | UUID/paging | Staff or owning Client | 200, 422 |
| `POST /clients/{client_id}/contacts` | Create contact | `ContactCreate` | `ClientContact` | contact method; one active primary | Staff or owning Client | 201, 409, 422 |
| `GET /clients/{client_id}/contacts/{id}` | Contact detail | — | `ClientContact` | contact must belong to path client | Staff or owning Client | 200 |
| `PATCH /clients/{client_id}/contacts/{id}` | Update contact | partial `ContactCreate` + `If-Match` | `ClientContact` | contact method/primary uniqueness | Staff or owning Client | 200, 409, 422 |
| `DELETE /clients/{client_id}/contacts/{id}` | Soft delete | `If-Match` | — | path ownership | Staff or owning Client | 204, 409 |

### Tax Returns

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /returns` | Filter filing engagements | `status,priority,tax_year,assignee_id,workflow_step,q`; paging/sort | `TaxReturnSummary[]` | shared filters | Staff; Client own, safe projection | 200, 422 |
| `POST /returns` | Create return | `ReturnCreate` | `TaxReturn` | active composite uniqueness; tenant owners | Staff | 201, 409, 422 |
| `GET /returns/{id}` | Return detail | — | `TaxReturn` with assignment/step summaries | UUID | Staff or owning Client | 200 |
| `PATCH /returns/{id}` | Update non-status fields | `ReturnPatch` + `If-Match` | `TaxReturn` | progress 0–100; date order; blocking rules | Staff; ownership fields Lead | 200, 409, 422 |
| `DELETE /returns/{id}` | Soft delete draft/cancelled return | `If-Match` | — | terminal/filed returns cannot ordinary-delete | Lead | 204, 409 |
| `POST /returns/{id}/status-transitions` | Atomically change status and append history | `StatusTransition` + `If-Match` | `TaxReturn` | legal transition; blocking/reason/date rules | Staff; filing/acceptance transitions cpa/manager | 200, 409, 422 |
| `GET /returns/{id}/status-history` | Immutable history | paging | `ReturnStatusHistory[]` | paging | Staff or owning Client, safe reasons | 200, 422 |
| `GET /returns/{id}/assignments` | Current/history assignments | `active_only`; paging | `ReturnAssignment[]` | boolean | Staff | 200, 422 |
| `POST /returns/{id}/assignments` | Assign staff | `AssignmentCreate` | `ReturnAssignment` | active uniqueness; role/user valid | Lead | 201, 409, 422 |
| `DELETE /returns/{id}/assignments/{assignment_id}` | End assignment, not erase | optional `ended_at`; `If-Match` | `ReturnAssignment` | end ≥ assigned | Lead | 200, 409, 422 |

### Workflow

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /returns/{id}/workflow` | Ordered steps/progress | — | `ReturnWorkflowStep[]` | — | Staff or owning Client, client-safe steps | 200 |
| `POST /returns/{id}/workflow` | Initialize documented template once | optional `template_key` | `ReturnWorkflowStep[]` | return has no started workflow; known template | Lead | 201, 409, 422 |
| `GET /returns/{id}/workflow/{step_id}` | Step detail | — | `ReturnWorkflowStep` | path ownership | Staff or owning Client if visible | 200 |
| `PATCH /returns/{id}/workflow/{step_id}` | Update step | `WorkflowStepPatch` + `If-Match` | `ReturnWorkflowStep` | date order; blocking/completion pairing | Staff; owner reassignment Lead | 200, 409, 422 |

### Documents and Versions

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /documents` | List documents | `status,document_type,tax_year,client_id,return_id,q`; paging/sort | `DocumentSummary[]` | filters | Staff; Client own/client-visible | 200, 422 |
| `POST /documents` | Create logical document | `DocumentCreate` | `Document` | year/type/context | Staff or Client for own client | 201, 409, 422 |
| `GET /documents/{id}` | Detail/current version | — | `Document` | UUID | Staff or owning Client | 200 |
| `PATCH /documents/{id}` | Update logical metadata | `DocumentPatch` + `If-Match` | `Document` | classification/context/review enum | Staff; Client limited display name before review | 200, 409, 422 |
| `DELETE /documents/{id}` | Soft delete | `If-Match` | — | cannot delete active evidence dependency without governed action | Staff; Client only own unprocessed upload | 204, 409 |
| `POST /documents/{id}/upload` | Initialize immutable version upload | `UploadInit`; idempotency key | `UploadSession`; see examples | MIME/size/checksum; document active | Staff or owning Client | 201, 409, 422 |
| `POST /documents/{id}/versions/{version_id}/complete` | Verify transfer/make current/queue processing | `UploadComplete`; idempotency key | `DocumentVersion` | object metadata exact; path ownership | Upload initiator or Staff | 200, 409, 422 |
| `GET /documents/{id}/versions` | List immutable versions | paging | `DocumentVersion[]` | paging | Staff or owning Client | 200, 422 |
| `GET /documents/{id}/versions/{version_id}` | Version metadata | — | `DocumentVersion` | path ownership | Staff or owning Client | 200 |
| `GET /documents/{id}/versions/{version_id}/download` | Obtain short-lived signed URL | optional `disposition=inline|attachment` | `DownloadGrant` | disposition | Staff or owning Client; access audited | 200, 422 |
| `GET /documents/{id}/versions/{version_id}/pages` | Page metadata | paging | `DocumentPage[]` | paging | Staff or owning Client | 200, 422 |

### AI Processing and Extracted Fields

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /ai/processing-runs` | List provenance runs | `state,processing_type,return_id,document_id`; paging | `AIProcessingRun[]` | enums/UUID | Staff | 200, 422 |
| `POST /ai/processing-runs` | Start simulated run | `ProcessingRunCreate`; idempotency key | `AIProcessingRun` | context required; immutable version | Staff | 202, 409, 422 |
| `GET /ai/processing-runs/{id}` | Run status/provenance | — | `AIProcessingRun` | UUID | Staff | 200 |
| `POST /ai/processing-runs/{id}/cancel` | Cancel queued/running run | optional `reason`; `If-Match` | `AIProcessingRun` | cancellable state | Staff | 200, 409, 422 |
| `GET /ai/processing-runs/{id}/extracted-fields` | Run outputs | `human_review_status,validation_result,confidence_min,max`; paging | `ExtractedField[]` | confidence range/enums | Staff | 200, 422 |
| `GET /ai/extracted-fields/{id}` | Field with effective value/evidence | — | `ExtractedField` | UUID | Staff | 200 |
| `PATCH /ai/extracted-fields/{id}` | Record human correction/review | `ExtractedFieldPatch` + `If-Match` | `ExtractedField` | correction/status consistency | Review | 200, 409, 422 |
| `GET /ai/extracted-fields/{id}/evidence` | Exact source regions | paging | `ExtractionEvidence[]` | paging | Staff | 200, 422 |

Original extracted values, normalized values, reasoning, run provenance, and evidence have no update
or delete endpoints.

### AI Recommendations

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /ai/recommendations` | Review queue | `status,risk_level,return_id,document_id,confidence_min,max`; paging/sort | `AIRecommendationSummary[]` | filters | Staff | 200, 422 |
| `GET /ai/recommendations/{id}` | Recommendation, evidence, original/effective state | — | `AIRecommendation` | UUID | Staff | 200 |
| `GET /ai/recommendations/{id}/evidence` | Ordered evidence | paging | `RecommendationEvidence[]` | paging | Staff | 200, 422 |
| `GET /ai/recommendations/{id}/review-actions` | Immutable review history | paging | `AIReviewAction[]` | paging | Staff | 200, 422 |
| `POST /ai/recommendations/{id}/accept` | Accept original/effective recommendation | `RecommendationDecision` + `If-Match` | `AIRecommendation`; example | pending/deferred/reopened only | Review | 200, 409, 422 |
| `POST /ai/recommendations/{id}/reject` | Reject with rationale | `RecommendationDecision` + `If-Match` | `AIRecommendation`; example | note required; legal state | Review | 200, 409, 422 |
| `POST /ai/recommendations/{id}/defer` | Defer decision | `RecommendationDecision` + `If-Match` | `AIRecommendation` | legal state | Review | 200, 409, 422 |
| `POST /ai/recommendations/{id}/reopen` | Reopen decided recommendation | `RecommendationDecision` + `If-Match` | `AIRecommendation` | accepted/rejected/deferred only | Review | 200, 409, 422 |
| `POST /ai/recommendations/{id}/edit` | Create reviewed effective revision/action | `RecommendationEdit` + `If-Match` | `AIRecommendation` | impact/currency pairing; note | Review | 200, 409, 422 |

There is no generic recommendation `PATCH` or `DELETE`; domain commands preserve original AI output
and append review actions.

### Tasks

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /tasks` | Work queue | `status,priority,assignee_id,return_id,document_id,due_from,to,q`; paging/sort | `TaskSummary[]` | shared filters | Staff; Client only client-visible assigned/request tasks | 200, 422 |
| `POST /tasks` | Create task | `TaskCreate` | `Task`; example | context tenant; no self-parent; blocking rules | Staff | 201, 409, 422 |
| `GET /tasks/{id}` | Task/comments summary | — | `Task` | UUID | Staff with client/return access; Client if visible | 200 |
| `PATCH /tasks/{id}` | Update/reassign/complete | `TaskPatch` + `If-Match` | `Task`; example | status/time, due, blocking, parent | Creator/assignee for state; Lead for reassignment | 200, 409, 422 |
| `DELETE /tasks/{id}` | Soft delete | `If-Match` | — | completed task deletion Lead only | Creator or Lead | 204, 409 |
| `GET /tasks/{id}/comments` | List comments | paging | `TaskComment[]` | paging | Task viewers; internal filtered for Client | 200, 422 |
| `POST /tasks/{id}/comments` | Add comment | `TaskCommentCreate` | `TaskComment` | nonblank ≤20,000 chars | Task viewers; clients cannot internal-comment | 201, 422 |

### Conversations and Messages

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /conversations` | List accessible threads | `status,client_id,return_id,document_id,task_id,q`; paging | `ConversationSummary[]` | filters | Participant or Staff with client access | 200, 422 |
| `POST /conversations` | Create contextual thread | `ConversationCreate` | `Conversation` | participants/context same tenant; Client own | Staff or Client | 201, 409, 422 |
| `GET /conversations/{id}` | Thread detail/participants | — | `Conversation` | UUID | Active participant; Lead oversight | 200 |
| `PATCH /conversations/{id}` | Subject/status update | subject/status + `If-Match` | `Conversation` | status enum/nonblank subject | Creator or Lead; Client cannot internal context | 200, 409, 422 |
| `DELETE /conversations/{id}` | Soft delete | `If-Match` | — | closed only unless Lead override | Lead | 204, 409 |
| `POST /conversations/{id}/participants` | Add/reactivate participant | `user_id,participant_role` | `ConversationParticipant` | same tenant/client access | Staff creator or Lead | 201, 409, 422 |
| `DELETE /conversations/{id}/participants/{user_id}` | Set participant `left_at` | `If-Match` | `ConversationParticipant` | cannot remove final staff participant from client thread | Self or Lead | 200, 409 |
| `GET /conversations/{id}/messages` | Chronological messages | `visibility,created_from,to`; paging/sort | `Message[]` | filters | Participant; Client never receives internal | 200, 422 |
| `POST /conversations/{id}/messages` | Send message and attachments | `MessageCreate`; idempotency key | `Message` | reply same conversation; attachment access; mentions | Active participant | 201, 409, 422 |
| `GET /messages/{id}` | Message detail | — | `Message` | UUID | Conversation viewer; visibility enforced | 200 |
| `PATCH /messages/{id}` | Edit body/visibility under edit policy | body/visibility + `If-Match` | `Message` | nonblank; client cannot internal | Author within policy or Lead | 200, 409, 422 |
| `DELETE /messages/{id}` | Soft-delete/tombstone | `If-Match` | — | immutable audit remains | Author within policy or Lead | 204, 409 |
| `POST /conversations/{id}/read` | Advance current participant read time | optional `read_at` | `ConversationParticipant` | cannot exceed server now materially | Active participant | 200, 422 |

### Notifications

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /notifications` | Current user's notifications | `read,channel,event_type`; paging | `Notification[]` | filters | Self | 200, 422 |
| `GET /notifications/unread-count` | Badge count | — | `{count}` | — | Self | 200 |
| `PATCH /notifications/{id}` | Set/clear read time | `NotificationPatch` + `If-Match` | `Notification` | timestamp | Recipient only | 200, 409, 422 |
| `POST /notifications/mark-all-read` | Mark selected/all as read | optional `before,event_type` | `{updated_count,read_at}` | timestamp/event | Self | 200, 422 |
| `DELETE /notifications/{id}` | Remove delivery record | — | — | — | Recipient only | 204 |

### Dashboard

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /dashboard` | Role-aware operational dashboard | optional `tax_year,assignee_id,due_from,to` | `Dashboard` (`summary`, pipeline, tasks, deadlines, AI queue, activity); example | filters | Any member; content scoped by role | 200, 422 |
| `GET /dashboard/return-pipeline` | Status counts and aging | optional `tax_year,assignee_id` | `PipelineBucket[]` | filters | Staff | 200, 422 |
| `GET /dashboard/workload` | Assignee task/return workload | optional `tax_year,status` | `WorkloadRow[]` | filters | Lead | 200, 422 |

Dashboard responses are projections only; they never mutate or invent business state.

### Unified Search

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /search` | Ranked cross-module search | required `q`; `types`, `status,tax_year,assignee_id,document_type,confidence_min,max`; paging | `SearchResult[]`; example | q 2–200; types subset; shared filters | Any member; each hit independently authorization-filtered | 200, 422 |
| `GET /search/suggestions` | Lightweight navigation suggestions | required `q`; optional `types`, limit 1–10 | `SearchSuggestion[]` | q/limit/types | Any member; same filtering | 200, 422 |

`types` is a comma-separated subset of `clients,returns,documents,tasks,messages,recommendations`.
Each hit has `type`, `id`, `title`, `subtitle`, safe `matched_text`, decimal-string `score`, and UI
`url`. Internal messages are excluded for clients; deleted rows are excluded. Ranking combines
full-text rank, trigram similarity, and recency with stable `type,id` tie-breaking.

### Timeline

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /timeline` | Firm activity feed | `event_type,actor_id,client_id,return_id,document_id,task_id,conversation_id,created_from,to`; paging | `TimelineEvent[]` | IDs/times | Staff; Client uses scoped client timeline | 200, 422 |
| `GET /clients/{id}/timeline` | Client activity | event/time filters; paging | `TimelineEvent[]` | filters | Staff or owning Client; redacted | 200, 422 |
| `GET /returns/{id}/timeline` | Return activity | event/time filters; paging | `TimelineEvent[]` | filters | Staff or owning Client; redacted | 200, 422 |

Timeline is append-only and has no create/update/delete public endpoint.

### Onboarding

| Method and URL | Purpose / auth | Request | Response / success | Validation | Permission | Codes |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /onboarding/sessions` | List sessions | `client_id,return_id,tax_year,status`; paging | `OnboardingSession[]` | filters | Staff; Client own | 200, 422 |
| `POST /onboarding/sessions` | Create resumable session | `OnboardingCreate` | `OnboardingSession` | one active match; year/return alignment | Staff or owning Client | 201, 409, 422 |
| `GET /onboarding/sessions/{id}` | Session with section progress | — | `OnboardingSession` | UUID | Staff or owning Client | 200 |
| `PATCH /onboarding/sessions/{id}` | Save status/current step | status, current step, completion + `If-Match` | `OnboardingSession` | legal status/date/progress consistency | Staff or owning Client; completion server-validated | 200, 409, 422 |
| `POST /onboarding/sessions/{id}/complete` | Validate required answers and complete | `If-Match` | `OnboardingSession` | required/visible answers complete | Staff or owning Client | 200, 409, 422 |
| `GET /onboarding/sessions/{id}/sections` | Ordered questionnaire | — | `QuestionnaireSection[]` including visible questions | — | Staff or owning Client; visibility rules applied | 200 |
| `POST /onboarding/sessions/{id}/sections` | Add definition before answers | `SectionCreate` | `QuestionnaireSection` | unique key/order; unstarted design only | Lead | 201, 409, 422 |
| `PATCH /onboarding/sections/{id}` | Update unstarted definition | partial `SectionCreate` + `If-Match` | `QuestionnaireSection` | no answered mutation | Lead | 200, 409, 422 |
| `POST /onboarding/sections/{id}/questions` | Add question before answers | `QuestionCreate` | `QuestionnaireQuestion` | options match answer type; unique key/order | Lead | 201, 409, 422 |
| `PATCH /onboarding/questions/{id}` | Update unstarted question | partial `QuestionCreate` + `If-Match` | `QuestionnaireQuestion` | cannot mutate answered prompt/type | Lead | 200, 409, 422 |
| `GET /onboarding/sessions/{id}/answers` | Current answers/review state | `review_status`; paging | `QuestionnaireAnswer[]` | enum | Staff or owning Client; reviewer fields safe | 200, 422 |
| `PUT /onboarding/sessions/{id}/answers/{question_id}` | Create/replace current answer | `AnswerUpsert` + `If-Match` when existing | `QuestionnaireAnswer` | visible question; exactly one typed value | Staff or owning Client | 200/201, 409, 422 |
| `POST /onboarding/answers/{id}/review` | Set CPA review state | `review_status,reviewer_note` + `If-Match` | `QuestionnaireAnswer` | reviewed states/note rules | Review | 200, 409, 422 |

Answered questionnaire definitions and ordinary answers have no delete endpoint. Sessions are
cancelled or superseded through status updates rather than deleted.

## 5. Permission invariants

1. The selected firm is resolved from the session; request bodies never choose `firm_id`.
2. Staff access remains subject to resource/client assignment policy even when a table says Staff.
3. A Client sees only its client aggregate and resources explicitly client-visible.
4. Internal task comments and messages are never serialized to clients.
5. Document downloads and AI evidence require authorization at request time; signed grants are
   short-lived and non-transferable where the storage provider supports it.
6. Only Review roles decide AI recommendations or review answers.
7. Only Lead roles manage return ownership, firm settings, workflows, or destructive exceptional
   actions.
8. Audit and timeline writes are service side effects, not caller-controlled API operations.

## 6. Endpoint summary

- **Authentication:** 4 — session, refresh, logout, current actor.
- **Firms:** 3 — current profile, update, statistics.
- **Users:** 6 — list, invite, detail, update, delete, replace roles.
- **Roles:** 3 — catalog, detail, members.
- **Clients:** 6 — list, create, detail, update, delete, summary.
- **Client Contacts:** 5 — list, create, detail, update, delete.
- **Tax Returns:** 10 — list/create/detail/update/delete, transition, history, assignments list/create/end.
- **Workflow:** 4 — get/init/detail/update.
- **Documents and Versions:** 11 — logical CRUD, upload lifecycle, versions, download, pages.
- **AI Processing and Extracted Fields:** 8 — runs, cancellation, fields, evidence.
- **AI Recommendations:** 9 — list/detail/evidence/history and five review commands.
- **Tasks:** 7 — CRUD-style work queue and comments.
- **Conversations and Messages:** 13 — threads, participants, messages, read state.
- **Notifications:** 5 — list, unread count, read state, mark all, delete.
- **Dashboard:** 3 — dashboard, pipeline, workload.
- **Search:** 2 — global search and suggestions.
- **Timeline:** 3 — firm, client, and return feeds.
- **Onboarding:** 13 — sessions, questionnaire definitions, answers, review.

Total: **115 documented operations**. All inherit the shared envelope, error, pagination, filtering,
sorting, validation, concurrency, idempotency, and tenant-isolation rules in this specification and
`OPENAPI_GUIDELINES.md`.
