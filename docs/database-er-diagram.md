# Database ER Diagrams

These logical Mermaid diagrams show cardinality and ownership. Repeated `firm_id` tenant references are intentionally omitted from some visual edges to keep the diagrams readable; every tenant-owned table is scoped to a firm as specified in [database-design.md](database-design.md).

## 1. High-level system ERD

```mermaid
erDiagram
    FIRMS ||--o{ USERS : employs
    FIRMS ||--o{ CLIENTS : serves
    FIRMS ||--o{ TAX_RETURNS : owns
    FIRMS ||--o{ DOCUMENTS : owns
    FIRMS ||--o{ TASKS : owns
    FIRMS ||--o{ CONVERSATIONS : owns
    FIRMS ||--o{ NOTIFICATIONS : delivers
    FIRMS ||--o{ TIMELINE_EVENTS : records
    FIRMS ||--o{ AUDIT_LOGS : audits

    CLIENTS ||--o{ TAX_RETURNS : files
    CLIENTS ||--o{ DOCUMENTS : provides
    CLIENTS ||--o{ CONVERSATIONS : discusses
    CLIENTS ||--o{ ONBOARDING_SESSIONS : completes

    TAX_RETURNS ||--o{ DOCUMENT_LINKS : links
    TAX_RETURNS ||--o{ RETURN_WORKFLOW_STEPS : progresses
    TAX_RETURNS ||--o{ AI_PROCESSING_RUNS : processes
    TAX_RETURNS ||--o{ AI_RECOMMENDATIONS : receives
    TAX_RETURNS ||--o{ TASKS : requires
    TAX_RETURNS ||--o{ CONVERSATIONS : contextualizes
```

## 2. Identity and client ERD

```mermaid
erDiagram
    FIRMS {
        uuid id PK
        varchar name
        varchar slug
        varchar status
        timestamptz created_at
    }
    USERS {
        uuid id PK
        uuid firm_id FK
        uuid client_id FK
        citext email
        varchar display_name
        varchar status
        timestamptz deleted_at
    }
    ROLES {
        uuid id PK
        uuid firm_id FK
        varchar code
        varchar name
    }
    USER_ROLES {
        uuid id PK
        uuid firm_id FK
        uuid user_id FK
        uuid role_id FK
    }
    CLIENTS {
        uuid id PK
        uuid firm_id FK
        varchar client_code
        varchar client_type
        varchar display_name
        varchar status
        timestamptz deleted_at
    }
    CLIENT_CONTACTS {
        uuid id PK
        uuid firm_id FK
        uuid client_id FK
        varchar name
        citext email
        boolean is_primary
        timestamptz deleted_at
    }

    FIRMS ||--o{ USERS : owns
    FIRMS ||--o{ ROLES : defines
    FIRMS ||--o{ CLIENTS : owns
    USERS ||--o{ USER_ROLES : receives
    ROLES ||--o{ USER_ROLES : assigned
    CLIENTS o|--o{ USERS : identifies_client_users
    CLIENTS ||--o{ CLIENT_CONTACTS : has
```

## 3. Tax-return and workflow ERD

```mermaid
erDiagram
    CLIENTS ||--o{ TAX_RETURNS : files
    TAX_RETURNS ||--o{ RETURN_ASSIGNMENTS : has
    USERS ||--o{ RETURN_ASSIGNMENTS : assigned
    TAX_RETURNS ||--o{ RETURN_STATUS_HISTORY : transitions
    USERS o|--o{ RETURN_STATUS_HISTORY : changes
    TAX_RETURNS ||--o{ RETURN_WORKFLOW_STEPS : contains
    USERS o|--o{ RETURN_WORKFLOW_STEPS : owns
    TAX_RETURNS ||--o{ TASKS : contextualizes
    CLIENTS o|--o{ TASKS : contextualizes
    DOCUMENTS o|--o{ TASKS : contextualizes
    AI_RECOMMENDATIONS o|--o{ TASKS : prompts
    USERS ||--o{ TASKS : creates
    USERS o|--o{ TASKS : assigned
    TASKS o|--o{ TASKS : parent_of
    TASKS ||--o{ TASK_COMMENTS : contains
    USERS ||--o{ TASK_COMMENTS : authors

    TAX_RETURNS {
        uuid id PK
        uuid firm_id FK
        uuid client_id FK
        integer tax_year
        varchar return_type
        varchar current_status
        varchar priority
        date filing_deadline
        smallint progress_percentage
        timestamptz deleted_at
    }
    RETURN_ASSIGNMENTS {
        uuid id PK
        uuid return_id FK
        uuid user_id FK
        varchar assignment_role
        timestamptz assigned_at
        timestamptz ended_at
    }
    RETURN_STATUS_HISTORY {
        uuid id PK
        uuid return_id FK
        varchar from_status
        varchar to_status
        uuid changed_by FK
        timestamptz changed_at
    }
    RETURN_WORKFLOW_STEPS {
        uuid id PK
        uuid return_id FK
        smallint step_order
        varchar status
        uuid owner_id FK
        boolean is_optional
    }
    TASKS {
        uuid id PK
        uuid firm_id FK
        uuid return_id FK
        uuid assignee_id FK
        varchar status
        varchar priority
        timestamptz due_at
        timestamptz deleted_at
    }
    TASK_COMMENTS {
        uuid id PK
        uuid task_id FK
        uuid author_id FK
        text body
        timestamptz created_at
    }
```

## 4. Document and AI traceability ERD

```mermaid
erDiagram
    CLIENTS o|--o{ DOCUMENTS : owns
    DOCUMENTS ||--|{ DOCUMENT_VERSIONS : versions
    DOCUMENTS o|--o| DOCUMENT_VERSIONS : current_version
    DOCUMENT_VERSIONS ||--|{ DOCUMENT_PAGES : pages
    DOCUMENTS ||--o{ DOCUMENT_LINKS : links
    TAX_RETURNS o|--o{ DOCUMENT_LINKS : linked_return

    TAX_RETURNS o|--o{ AI_PROCESSING_RUNS : processed
    DOCUMENTS o|--o{ AI_PROCESSING_RUNS : processed
    DOCUMENT_VERSIONS o|--o{ AI_PROCESSING_RUNS : input
    AI_PROCESSING_RUNS ||--o{ EXTRACTED_FIELDS : produces
    EXTRACTED_FIELDS ||--o{ EXTRACTION_EVIDENCE : supported_by
    DOCUMENT_VERSIONS ||--o{ EXTRACTION_EVIDENCE : cites
    DOCUMENT_PAGES ||--o{ EXTRACTION_EVIDENCE : locates

    TAX_RETURNS ||--o{ AI_RECOMMENDATIONS : receives
    DOCUMENTS o|--o{ AI_RECOMMENDATIONS : concerns
    EXTRACTED_FIELDS o|--o{ AI_RECOMMENDATIONS : concerns
    AI_PROCESSING_RUNS ||--o{ AI_RECOMMENDATIONS : produces
    AI_RECOMMENDATIONS ||--o{ RECOMMENDATION_EVIDENCE : supported_by
    DOCUMENT_PAGES o|--o{ RECOMMENDATION_EVIDENCE : cites
    EXTRACTED_FIELDS o|--o{ RECOMMENDATION_EVIDENCE : cites
    AI_RECOMMENDATIONS ||--o{ AI_REVIEW_ACTIONS : reviewed_by
    USERS ||--o{ AI_REVIEW_ACTIONS : performs

    DOCUMENTS {
        uuid id PK
        uuid firm_id FK
        uuid client_id FK
        uuid current_version_id FK
        varchar document_type
        varchar processing_status
        varchar review_status
        timestamptz deleted_at
    }
    DOCUMENT_VERSIONS {
        uuid id PK
        uuid document_id FK
        integer version_number
        text storage_key
        varchar checksum_sha256
        bigint file_size_bytes
    }
    DOCUMENT_PAGES {
        uuid id PK
        uuid document_version_id FK
        integer page_number
        integer width_pixels
        integer height_pixels
    }
    AI_PROCESSING_RUNS {
        uuid id PK
        uuid return_id FK
        uuid document_version_id FK
        varchar processing_type
        varchar state
        varchar model_version
    }
    EXTRACTED_FIELDS {
        uuid id PK
        uuid processing_run_id FK
        varchar field_name
        text extracted_value
        numeric confidence_score
        text human_corrected_value
    }
    EXTRACTION_EVIDENCE {
        uuid id PK
        uuid extracted_field_id FK
        uuid document_page_id FK
        numeric bbox_x
        numeric bbox_y
        numeric bbox_width
        numeric bbox_height
    }
    AI_RECOMMENDATIONS {
        uuid id PK
        uuid return_id FK
        uuid document_id FK
        uuid extracted_field_id FK
        varchar category
        numeric confidence_score
        varchar status
    }
    AI_REVIEW_ACTIONS {
        uuid id PK
        uuid recommendation_id FK
        uuid reviewer_id FK
        varchar action
        jsonb previous_state
        jsonb new_state
    }
```

## 5. Collaboration and notification ERD

```mermaid
erDiagram
    CLIENTS ||--o{ CONVERSATIONS : has
    TAX_RETURNS o|--o{ CONVERSATIONS : contextualizes
    DOCUMENTS o|--o{ CONVERSATIONS : contextualizes
    TASKS o|--o{ CONVERSATIONS : contextualizes
    CONVERSATIONS ||--o{ CONVERSATION_PARTICIPANTS : includes
    USERS ||--o{ CONVERSATION_PARTICIPANTS : participates
    CONVERSATIONS ||--o{ MESSAGES : contains
    USERS ||--o{ MESSAGES : authors
    MESSAGES o|--o{ MESSAGES : replies_to
    MESSAGES ||--o{ MESSAGE_ATTACHMENTS : attaches
    DOCUMENT_VERSIONS ||--o{ MESSAGE_ATTACHMENTS : references
    USERS ||--o{ NOTIFICATIONS : receives
    USERS o|--o{ TIMELINE_EVENTS : acts
    USERS o|--o{ AUDIT_LOGS : acts

    CONVERSATIONS {
        uuid id PK
        uuid firm_id FK
        uuid client_id FK
        uuid return_id FK
        uuid document_id FK
        uuid task_id FK
        varchar status
        timestamptz deleted_at
    }
    CONVERSATION_PARTICIPANTS {
        uuid id PK
        uuid conversation_id FK
        uuid user_id FK
        timestamptz last_read_at
    }
    MESSAGES {
        uuid id PK
        uuid conversation_id FK
        uuid author_id FK
        uuid reply_to_id FK
        varchar visibility
        text body
        timestamptz deleted_at
    }
    MESSAGE_ATTACHMENTS {
        uuid id PK
        uuid message_id FK
        uuid document_version_id FK
    }
    NOTIFICATIONS {
        uuid id PK
        uuid firm_id FK
        uuid recipient_id FK
        varchar event_type
        varchar entity_type
        uuid entity_id
        timestamptz read_at
    }
    TIMELINE_EVENTS {
        uuid id PK
        uuid firm_id FK
        uuid actor_id FK
        varchar event_type
        varchar entity_type
        uuid entity_id
        timestamptz occurred_at
    }
    AUDIT_LOGS {
        uuid id PK
        uuid firm_id FK
        uuid actor_id FK
        varchar action
        varchar entity_type
        uuid entity_id
        jsonb changed_fields
        timestamptz occurred_at
    }
```

## 6. Onboarding ERD

```mermaid
erDiagram
    CLIENTS ||--o{ ONBOARDING_SESSIONS : completes
    TAX_RETURNS o|--o| ONBOARDING_SESSIONS : initializes
    ONBOARDING_SESSIONS ||--|{ QUESTIONNAIRE_SECTIONS : contains
    QUESTIONNAIRE_SECTIONS ||--|{ QUESTIONNAIRE_QUESTIONS : contains
    QUESTIONNAIRE_QUESTIONS ||--o{ QUESTIONNAIRE_ANSWERS : receives
    USERS ||--o{ QUESTIONNAIRE_ANSWERS : answers
    USERS o|--o{ QUESTIONNAIRE_ANSWERS : reviews

    ONBOARDING_SESSIONS {
        uuid id PK
        uuid firm_id FK
        uuid client_id FK
        uuid return_id FK
        integer tax_year
        varchar status
        smallint completion_percentage
        timestamptz started_at
        timestamptz completed_at
    }
    QUESTIONNAIRE_SECTIONS {
        uuid id PK
        uuid onboarding_session_id FK
        smallint section_order
        varchar title
        jsonb visibility_rules
    }
    QUESTIONNAIRE_QUESTIONS {
        uuid id PK
        uuid section_id FK
        smallint question_order
        varchar answer_type
        boolean is_required
        jsonb options
        jsonb conditional_rules
    }
    QUESTIONNAIRE_ANSWERS {
        uuid id PK
        uuid question_id FK
        uuid answered_by FK
        text value_text
        numeric value_number
        boolean value_boolean
        date value_date
        jsonb value_json
        varchar review_status
        uuid reviewed_by FK
    }
```

## Cardinality notes

- A return may have no onboarding session when imported or created by staff; an onboarding session may initially exist before a return, hence optional return linkage.
- A document must have at least one version after upload completion. Draft upload state may exist outside the committed document aggregate.
- A conversation has exactly one client context in the MVP and optional return/document/task context.
- Polymorphic notification, timeline, audit, and document-link targets cannot use a single conventional FK. Services validate type/ID pairs and tenant ownership; explicit high-value foreign keys remain on core workflow tables.
