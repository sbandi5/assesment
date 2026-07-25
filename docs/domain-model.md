# Ledgerly Domain Model

Status: proposed architecture  
Scope: multi-tenant MVP and assessment foundation  
Implementation: intentionally deferred

## Domain goals

Ledgerly is a firm-centered tax preparation workspace connecting clients, tax professionals, source documents, return work, communication, and human-reviewed AI assistance. The model favors explicit relationships and immutable evidence over opaque JSON blobs. `tax_returns` is the central workflow entity, but documents, conversations, tasks, and onboarding remain independent aggregates that may optionally attach to a return.

All tenant-owned aggregates carry `firm_id`. IDs are UUIDs, timestamps are UTC `timestamptz`, and recoverable business records use selective soft deletion. Core state is relational; JSONB is limited to conditional rules, provider metadata, explainability payloads, and non-query-critical extension data.

## Shared vocabulary

- **Firm**: tenant and primary isolation boundary.
- **Client**: taxpayer or organization served by one firm.
- **Tax return**: one filing engagement for a client, tax year, return type, and jurisdiction.
- **Document**: logical tax document; its binary lives in object storage and its immutable files are represented by versions.
- **Extracted field**: original machine-produced value from a processing run.
- **Evidence**: exact source regions supporting an extraction or recommendation.
- **Recommendation**: machine-generated, reviewable suggestion that never overwrites its original output.
- **Workflow step**: system-defined progress milestone on a return.
- **Task**: assignable unit of human work, independent of workflow structure.
- **Conversation**: contextual thread containing client-visible messages or internal firm notes.

## Aggregate overview

| Aggregate root     | Owned/closely controlled records            | Important external references                 |
| ------------------ | ------------------------------------------- | --------------------------------------------- |
| Firm               | roles, user memberships                     | all tenant-owned aggregates                   |
| Client             | contacts                                    | returns, documents, conversations, onboarding |
| Tax return         | assignments, workflow steps, status history | client, documents, AI, tasks, conversations   |
| Document           | versions, pages, links                      | client, return, extracted fields, messages    |
| AI processing run  | extracted fields, extraction evidence       | document/version/page, return                 |
| AI recommendation  | evidence, review actions                    | return, document, extracted field             |
| Task               | comments                                    | client, return, document, recommendation      |
| Conversation       | participants, messages, attachments         | client, return, document, task                |
| Onboarding session | sections, questions, answers                | client, return                                |

Cross-aggregate changes are coordinated by services and recorded through timeline or audit events. Child rows that are immutable evidence are not soft-deleted.

## 1. Identity and tenancy

**Responsibility.** Defines the tenant boundary, application identities, and coarse roles.

**Primary entities.** `firms`, `users`, `roles`, `user_roles`.

**Relationships.**

- A firm owns users through `users.firm_id`.
- A user may hold several roles within the same firm through `user_roles`.
- A future client-user association is represented by nullable `users.client_id`; it must reference a client in the same firm.

**Rules.**

- Email identity is unique within a firm, not globally.
- Seed one demonstration firm, while every query and uniqueness rule remains multi-firm capable.
- Roles are coarse product personas: `firm_admin`, `manager`, `cpa`, `reviewer`, `preparer`, and `client`.
- This is not a granular permission engine. Future permissions may attach to roles without changing `user_roles`.
- A user may be both staff and client-facing in product terms, but access is always evaluated in a selected firm and role context.

**Role responsibilities.**

| Role         | Intended responsibility                                  |
| ------------ | -------------------------------------------------------- |
| `firm_admin` | firm configuration, membership, oversight                |
| `manager`    | workload, assignments, escalation, reporting             |
| `cpa`        | professional review, decisions, filing authorization     |
| `reviewer`   | quality review and issue resolution                      |
| `preparer`   | preparation, document review, client follow-up           |
| `client`     | own onboarding, documents, requests, messages, approvals |

**Challenges supported.** Role-aware experiences, navigation/orientation, collaboration.

## 2. Firm administration

**Responsibility.** Stores tenant profile, lifecycle, locale defaults, and product configuration.

**Primary entity.** `firms`.

**Relationships.** A firm owns every business aggregate. Operational preferences belong in constrained columns where queried; limited `settings` JSONB may hold non-critical UI defaults.

**Rules.**

- Firm status determines whether tenant operations are allowed.
- Tenant IDs are never inferred solely from request payloads; request context supplies the authorized firm.
- Firm records are normally deactivated rather than deleted.

**Aggregate root.** Firm.

**Challenges supported.** Role-aware experiences, dashboards, consistent status.

## 3. Client management

**Responsibility.** Represents individual and business taxpayers and their contacts without turning return-specific data into permanent client attributes.

**Primary entities.** `clients`, `client_contacts`.

**Relationships.**

- A firm owns many clients.
- A client owns contacts and relates to returns, documents, conversations, onboarding sessions, and tasks.
- Client users may reference one client through `users.client_id`.

**Rules.**

- Client code is unique per firm.
- `client_type` distinguishes individual and organization; legal/tax identifiers are deliberately not specified for the MVP.
- A client may have several contacts, but at most one active primary contact per client.
- Contacts inherit the client and firm tenant boundary.
- Clients and contacts are recoverable business records; client deletion does not erase immutable history.

**Aggregate root.** Client.

**Challenges supported.** Collaboration, onboarding, role-aware experiences, context-aware navigation.

## 4. Tax-return lifecycle

**Responsibility.** Coordinates a filing engagement and makes current progress legible while preserving its full history.

**Primary entities.** `tax_returns`, `return_assignments`, `return_status_history`, `return_workflow_steps`.

**Relationships.**

- Each return belongs to one firm and client.
- A return has assignments, workflow steps, status history, documents through links, processing runs, recommendations, tasks, conversations, onboarding, and timeline events.
- Preparer and reviewer convenience columns on `tax_returns` provide fast current ownership; `return_assignments` preserves broader or historical assignments.

**Rules.**

- One active return is unique by firm, client, tax year, return type, jurisdiction, and amendment sequence.
- `current_status` is a mutable projection for filtering and dashboards.
- `return_status_history` is append-only and records every transition, actor, reason, and timestamp.
- Status changes update current state and append history atomically.
- Progress is 0-100 and is not a substitute for status.
- Blocking reason and next action explain what prevents movement and who should act.
- Workflow steps are predefined process milestones; tasks are independently assignable work items.
- Dates follow valid ordering: submitted <= filed <= accepted where present. Rejection may follow filing and precede later resubmission.

**Return types.** `individual`, `business`, `partnership`, `corporation`, `s_corporation`, `trust`, `nonprofit`.

**Lifecycle status catalog.** `draft`, `onboarding`, `waiting_for_client`, `documents_received`, `ai_processing`, `preparation`, `ready_for_review`, `cpa_review`, `manager_review`, `ready_to_file`, `filed`, `accepted`, `rejected`, `amended`, `completed`, `archived`.

**Aggregate root.** Tax return.

**Challenges supported.** Return status and progress, actionable dashboard, context navigation, complexity management.

## 5. Document management

**Responsibility.** Manages logical documents, immutable file versions, page geometry, and links to business objects.

**Primary entities.** `documents`, `document_versions`, `document_pages`, `document_links`.

**Relationships.**

- A document belongs to a firm and optionally a client or primary return.
- Versions belong to a document; pages belong to a version.
- `document_links` supports additional links to returns, tasks, conversations, or other supported entity types without duplicating the file.
- AI extraction points to a specific immutable version/page.

**Rules.**

- No raw binary is stored in PostgreSQL. `storage_key` identifies an object in private storage.
- Original name, MIME type, size, checksum, and storage key live on the immutable version; the logical document carries display and classification state.
- Exactly one version per document is current. `documents.current_version_id` is a convenience pointer and must reference that document.
- Checksums support duplicate detection but do not automatically prove two documents are semantically identical.
- Documents are soft-deletable; versions and pages are retained for traceability unless a governed purge removes the entire aggregate.
- Review and processing status are separate: processing describes pipeline state; review describes human assurance.

**Document types.** `w_2`, `1099_int`, `1099_div`, `1099_nec`, `1099_misc`, `1098`, `schedule_c_support`, `schedule_e_support`, `k_1`, `bank_statement`, `brokerage_statement`, `business_expense_receipt`, `property_tax_statement`, `medical_expense_summary`, `donation_receipt`, `identity_document`, `prior_year_return`, `other`.

**Aggregate root.** Document.

**Challenges supported.** Source traceability, complexity navigation, collaboration, interaction affordances.

## 6. AI-assisted extraction and recommendation

**Responsibility.** Preserves simulated or real processing provenance, original outputs, source evidence, uncertainty, explanations, and human review.

**Primary entities.** `ai_processing_runs`, `extracted_fields`, `extraction_evidence`, `ai_recommendations`, `recommendation_evidence`, `ai_review_actions`.

**Relationships.**

- A processing run relates to a return and/or document version.
- A run produces extracted fields; each field can cite multiple evidence regions.
- Recommendations relate to a return and optionally a document or extracted field.
- Recommendations own evidence and append-only human review actions.

**Rules.**

- Processing runs record provider/model/pipeline versions but do not require a live provider.
- Original `extracted_value`, normalized output, recommendation text, and generation metadata are immutable after creation.
- Corrections live in `human_corrected_value`; review history lives in actions.
- Confidence is decimal 0-1 and must be presented with evidence and uncertainty context.
- Evidence stores normalized bounding coordinates (`x`, `y`, `width`, `height`, each 0-1), enabling zoom-independent overlays on the exact page.
- One extracted value may use multiple regions or pages.
- Recommendations may be accepted, rejected, edited, deferred, or reopened. Each action preserves previous/new state, actor, note, and time.
- Financial impact uses `numeric`, currency, and explicit direction; never floating point.

**Aggregate roots.** AI processing run and AI recommendation.

**Challenges supported.** Source traceability, trustworthy AI, clear affordances, complexity navigation.

## 7. Workflow and task management

**Responsibility.** Represents system process milestones and user-owned work without conflating the two.

**Primary entities.** `return_workflow_steps`, `tasks`, `task_comments`.

**Relationships.**

- A workflow step belongs to exactly one return and can have an owner.
- A task belongs to a firm and may relate to a client, return, document, recommendation, or parent task.
- Tasks have creator, assignee, and comments.

**Rules.**

- Step order is unique per return.
- Workflow steps describe expected process progression and feed shared status; they are not an inbox.
- Tasks describe actionable work, can be ad hoc, can outlive a workflow step, and drive personal dashboards.
- A task should have at least one business context when it is not firm-wide.
- Parent tasks must be in the same firm and cannot parent themselves.
- Completion timestamp is required only for completed tasks.
- Soft deletion applies to tasks, not comments used as work history.

**Task statuses.** `open`, `in_progress`, `blocked`, `awaiting_client`, `awaiting_review`, `completed`, `cancelled`.

**Priorities.** `low`, `normal`, `high`, `urgent`.

**Aggregate root.** Task.

**Challenges supported.** Actionable dashboard, shared status, collaboration, first-time clarity.

## 8. Collaboration and communication

**Responsibility.** Keeps communication attached to the tax context and clearly separates internal work from client-visible conversation.

**Primary entities.** `conversations`, `conversation_participants`, `messages`, `message_attachments`.

**Relationships.**

- A conversation belongs to a firm and client and may link to a return, document, or task.
- Participants link users to conversations.
- Messages belong to conversations, may reply to an earlier message, and may attach document versions.

**Rules.**

- `visibility=client_visible` messages are available to authorized client participants.
- `visibility=internal` messages are firm notes and must never be returned to client-role queries.
- Visibility is enforced in service queries, not only hidden in the UI.
- Internal and client-visible messages may coexist in one contextual thread, but recipient eligibility is checked before publishing.
- Participant, author, related entities, and attachments must share the conversation's firm.
- Messages are soft-deletable for user-facing recovery; edits preserve `edited_at`, while audit logs preserve material changes.

**Aggregate root.** Conversation.

**Challenges supported.** Client/CPA collaboration, contextual navigation, role-aware experiences.

## 9. Notifications

**Responsibility.** Delivers user-specific awareness without becoming the source of business truth.

**Primary entity.** `notifications`.

**Relationships.** A notification belongs to a firm and recipient user and may point to a return, client, document, task, conversation, message, or recommendation through typed entity references.

**Rules.**

- Notifications are derived delivery records; the referenced business aggregate remains authoritative.
- Read state is per recipient.
- Duplicate event delivery is prevented with a tenant-scoped idempotency key when available.
- Client recipients receive only events they are permitted to open.

**Challenges supported.** Actionable dashboards, collaboration, first-time clarity.

## 10. Timeline and activity

**Responsibility.** Provides a human-readable cross-object activity stream for orientation and recent-work views.

**Primary entity.** `timeline_events`.

**Relationships.** Events belong to a firm and may attach to client/return/document/task/conversation/recommendation, with actor and typed subject references.

**Rules.**

- Timeline events are append-only.
- Event payload contains safe presentation context, not sensitive raw documents or secrets.
- Timeline is optimized for product orientation; audit logs are optimized for forensic change history.

**Challenges supported.** Navigation/orientation, status visibility, dashboards, complexity navigation.

## 11. Auditing

**Responsibility.** Records important state changes, actors, request correlation, and before/after information.

**Primary entity.** `audit_logs`.

**Relationships.** Audit rows belong to a firm, optionally identify an actor, and reference a typed entity.

**Rules.**

- Audit logs are immutable and not soft-deleted.
- Sensitive fields are redacted or represented by changed-field names/hashes; never copy files, SSNs, or full financial payloads into logs.
- Request ID and source context enable correlation with structured application logs.
- Audit writes for material business changes occur in the same transaction where practical.

**Challenges supported.** Source traceability, trustworthy AI, role clarity, status trust.

## 12. Onboarding and questionnaires

**Responsibility.** Preserves resumable first-run progress, dynamic questionnaire structure, client answers, and CPA review.

**Primary entities.** `onboarding_sessions`, `questionnaire_sections`, `questionnaire_questions`, `questionnaire_answers`.

**Relationships.**

- A session belongs to a firm/client and optionally a return.
- Sections and questions belong to a session; answers belong to questions and users.

**Rules.**

- Completion is 0-100 and resumable.
- Section and question order is unique within the parent.
- Conditional logic and option definitions may use JSONB because rule shapes evolve; answers remain relational and queryable.
- Answer values use typed nullable columns plus limited JSONB for multi-select/structured answers, with a check ensuring the appropriate representation.
- Review status, reviewer, and review timestamp are distinct from the client answer.
- Answer revisions are auditable; important changes generate audit/timeline events.

**Aggregate root.** Onboarding session.

**Challenges supported.** First-time experience, complexity navigation, collaboration.

## 13. Search and dashboard projections

**Responsibility.** Provides discoverability and decision-oriented queries without introducing premature services or duplicated truth.

**Primary entities.** Existing normalized entities; no dashboard table.

**Search.**

- PostgreSQL full-text vectors support message, task, document display name, recommendation, and client-name text.
- `pg_trgm` indexes support typo-tolerant names, filenames, and identifiers.
- Search services execute a `UNION ALL` of tenant-scoped result projections and rank within result type.
- Internal messages are excluded for client roles before ranking.
- A future search service may consume outbox/change events while preserving stable object IDs and authorization filters.

**Dashboard queries.**

- Returns requiring attention: current status, blocking reason, priority, deadline.
- Approaching deadlines: return deadline partial index for active states.
- Waiting for client: current status plus open `awaiting_client` tasks.
- Low-confidence extraction: extracted fields below threshold and pending review.
- Pending recommendations: recommendation status and confidence/risk.
- Overdue tasks: due date, status, assignee.
- Unread messages: participant last-read time compared with message creation.
- Workload: active assignments grouped by preparer/reviewer.
- Status distribution: current return status grouped per firm.
- Recent activity: timeline events by firm and occurred time.

Start with indexed relational queries. Add materialized views only after measured query cost or data volume justifies them.

**Challenges supported.** Actionable dashboard, complexity navigation, contextual search.

## Multi-tenancy enforcement

1. Authorized request context supplies `firm_id`; public payloads cannot select another firm.
2. Every repository method for tenant data requires `firm_id`.
3. Foreign keys that connect tenant-owned tables should use composite `(firm_id, id)` references where practical, backed by `UNIQUE (firm_id, id)`.
4. Tenant-scoped unique constraints prevent cross-firm coupling.
5. Client users are additionally scoped to `users.client_id`.
6. Background jobs carry explicit firm context.
7. Tests attempt cross-firm reads and writes.
8. PostgreSQL Row-Level Security is a future defense-in-depth option; it is not required for the MVP.

## Soft deletion and immutability

**Soft-delete:** clients, client contacts, tax returns, documents, tasks, conversations, messages, users where account recovery is required.

**Immutable/append-only:** return status history, AI review actions, extraction/recommendation evidence, timeline events, audit logs, document versions after upload, and completed processing-run outputs.

Default repository queries exclude `deleted_at IS NOT NULL`. Uniqueness for recoverable natural keys uses partial unique indexes over active rows. Purge and legal-hold behavior is future governed work, not ordinary soft deletion.

## Privacy and retention

- Apply least privilege at service and object-storage layers.
- Encrypt traffic with TLS and use provider-managed encryption at rest.
- Use opaque, private storage keys and short-lived signed URLs.
- Never log SSNs, full financial values, document contents, prompts containing taxpayer data, or signed URLs.
- Maintain auditability without duplicating sensitive payloads.
- Make retention periods configurable by record class and firm policy.
- Design future purge, export, legal-hold, and subject-request workflows around aggregate ownership.
- Do not claim this prototype is legally or regulatorily compliant; formal controls, threat modeling, and legal review remain future work.
