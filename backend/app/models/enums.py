from enum import StrEnum


class FirmStatus(StrEnum):
    ACTIVE = "active"
    SUSPENDED = "suspended"
    CLOSED = "closed"


class UserStatus(StrEnum):
    INVITED = "invited"
    ACTIVE = "active"
    DISABLED = "disabled"


class RoleCode(StrEnum):
    FIRM_ADMIN = "firm_admin"
    MANAGER = "manager"
    CPA = "cpa"
    REVIEWER = "reviewer"
    PREPARER = "preparer"
    CLIENT = "client"


class ClientType(StrEnum):
    INDIVIDUAL = "individual"
    ORGANIZATION = "organization"


class ClientStatus(StrEnum):
    PROSPECT = "prospect"
    ACTIVE = "active"
    INACTIVE = "inactive"
    ARCHIVED = "archived"


class ReturnType(StrEnum):
    INDIVIDUAL = "individual"
    BUSINESS = "business"
    PARTNERSHIP = "partnership"
    CORPORATION = "corporation"
    S_CORPORATION = "s_corporation"
    TRUST = "trust"
    NONPROFIT = "nonprofit"


class ReturnStatus(StrEnum):
    DRAFT = "draft"
    ONBOARDING = "onboarding"
    WAITING_FOR_CLIENT = "waiting_for_client"
    DOCUMENTS_RECEIVED = "documents_received"
    AI_PROCESSING = "ai_processing"
    PREPARATION = "preparation"
    READY_FOR_REVIEW = "ready_for_review"
    CPA_REVIEW = "cpa_review"
    MANAGER_REVIEW = "manager_review"
    READY_TO_FILE = "ready_to_file"
    FILED = "filed"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    AMENDED = "amended"
    COMPLETED = "completed"
    ARCHIVED = "archived"


class Priority(StrEnum):
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"
    URGENT = "urgent"


class AssignmentRole(StrEnum):
    PREPARER = "preparer"
    REVIEWER = "reviewer"
    CPA = "cpa"
    MANAGER = "manager"
    SUPPORT = "support"


class WorkflowStepStatus(StrEnum):
    PENDING = "pending"
    READY = "ready"
    IN_PROGRESS = "in_progress"
    BLOCKED = "blocked"
    COMPLETED = "completed"
    SKIPPED = "skipped"


class DocumentType(StrEnum):
    W_2 = "w_2"
    FORM_1099_INT = "1099_int"
    FORM_1099_DIV = "1099_div"
    FORM_1099_NEC = "1099_nec"
    FORM_1099_MISC = "1099_misc"
    FORM_1098 = "1098"
    SCHEDULE_C_SUPPORT = "schedule_c_support"
    SCHEDULE_E_SUPPORT = "schedule_e_support"
    K_1 = "k_1"
    BANK_STATEMENT = "bank_statement"
    BROKERAGE_STATEMENT = "brokerage_statement"
    BUSINESS_EXPENSE_RECEIPT = "business_expense_receipt"
    PROPERTY_TAX_STATEMENT = "property_tax_statement"
    MEDICAL_EXPENSE_SUMMARY = "medical_expense_summary"
    DONATION_RECEIPT = "donation_receipt"
    IDENTITY_DOCUMENT = "identity_document"
    PRIOR_YEAR_RETURN = "prior_year_return"
    OTHER = "other"


class DocumentProcessingStatus(StrEnum):
    PENDING = "pending"
    QUEUED = "queued"
    PROCESSING = "processing"
    PROCESSED = "processed"
    FAILED = "failed"


class DocumentReviewStatus(StrEnum):
    UNREVIEWED = "unreviewed"
    NEEDS_REVIEW = "needs_review"
    VERIFIED = "verified"
    REJECTED = "rejected"


class UploadSource(StrEnum):
    CLIENT_PORTAL = "client_portal"
    STAFF_UPLOAD = "staff_upload"
    EMAIL_IMPORT = "email_import"
    INTEGRATION = "integration"
    SYSTEM = "system"


class AIRunState(StrEnum):
    QUEUED = "queued"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class ValueType(StrEnum):
    TEXT = "text"
    INTEGER = "integer"
    DECIMAL = "decimal"
    CURRENCY = "currency"
    DATE = "date"
    BOOLEAN = "boolean"
    IDENTIFIER = "identifier"
    JSON = "json"


class ValidationResult(StrEnum):
    NOT_VALIDATED = "not_validated"
    VALID = "valid"
    INVALID = "invalid"
    WARNING = "warning"


class HumanReviewStatus(StrEnum):
    PENDING = "pending"
    VERIFIED = "verified"
    CORRECTED = "corrected"
    REJECTED = "rejected"
    NOT_REQUIRED = "not_required"


class RecommendationStatus(StrEnum):
    PENDING_REVIEW = "pending_review"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    EDITED = "edited"
    DEFERRED = "deferred"
    REOPENED = "reopened"
    SUPERSEDED = "superseded"


class AIReviewActionType(StrEnum):
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    EDITED = "edited"
    DEFERRED = "deferred"
    REOPENED = "reopened"


class RiskLevel(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class TaskStatus(StrEnum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    BLOCKED = "blocked"
    AWAITING_CLIENT = "awaiting_client"
    AWAITING_REVIEW = "awaiting_review"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class ConversationStatus(StrEnum):
    OPEN = "open"
    RESOLVED = "resolved"
    ARCHIVED = "archived"


class MessageVisibility(StrEnum):
    CLIENT_VISIBLE = "client_visible"
    INTERNAL = "internal"


class MessageType(StrEnum):
    TEXT = "text"
    REQUEST = "request"
    SYSTEM_EVENT = "system_event"


class NotificationChannel(StrEnum):
    IN_APP = "in_app"
    EMAIL = "email"


class OnboardingStatus(StrEnum):
    NOT_STARTED = "not_started"
    IN_PROGRESS = "in_progress"
    SUBMITTED = "submitted"
    UNDER_REVIEW = "under_review"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    SUPERSEDED = "superseded"


class AnswerType(StrEnum):
    SHORT_TEXT = "short_text"
    LONG_TEXT = "long_text"
    INTEGER = "integer"
    DECIMAL = "decimal"
    CURRENCY = "currency"
    BOOLEAN = "boolean"
    DATE = "date"
    SINGLE_SELECT = "single_select"
    MULTI_SELECT = "multi_select"
    DOCUMENT_REFERENCE = "document_reference"


class AnswerReviewStatus(StrEnum):
    NOT_REVIEWED = "not_reviewed"
    NEEDS_REVIEW = "needs_review"
    APPROVED = "approved"
    FLAGGED = "flagged"
