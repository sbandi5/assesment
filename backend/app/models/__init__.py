from app.database.base import Base
from app.models.activity import AuditLog, Notification, TimelineEvent
from app.models.ai import (
    AIProcessingRun,
    AIRecommendation,
    AIReviewAction,
    ExtractedField,
    ExtractionEvidence,
    RecommendationEvidence,
)
from app.models.client import Client, ClientContact
from app.models.communication import (
    Conversation,
    ConversationParticipant,
    Message,
    MessageAttachment,
)
from app.models.document import Document, DocumentLink, DocumentPage, DocumentVersion
from app.models.identity import Firm, Role, User, UserRole
from app.models.onboarding import (
    OnboardingSession,
    QuestionnaireAnswer,
    QuestionnaireQuestion,
    QuestionnaireSection,
)
from app.models.tax_return import (
    ReturnAssignment,
    ReturnStatusHistory,
    ReturnWorkflowStep,
    TaxReturn,
)
from app.models.workflow import Task, TaskComment

__all__ = [
    "Base",
    "Firm",
    "User",
    "Role",
    "UserRole",
    "Client",
    "ClientContact",
    "TaxReturn",
    "ReturnAssignment",
    "ReturnWorkflowStep",
    "ReturnStatusHistory",
    "Document",
    "DocumentVersion",
    "DocumentPage",
    "DocumentLink",
    "AIProcessingRun",
    "ExtractedField",
    "ExtractionEvidence",
    "AIRecommendation",
    "RecommendationEvidence",
    "AIReviewAction",
    "Task",
    "TaskComment",
    "Conversation",
    "ConversationParticipant",
    "Message",
    "MessageAttachment",
    "Notification",
    "TimelineEvent",
    "AuditLog",
    "OnboardingSession",
    "QuestionnaireSection",
    "QuestionnaireQuestion",
    "QuestionnaireAnswer",
]
