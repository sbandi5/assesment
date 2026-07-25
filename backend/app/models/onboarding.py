from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    SmallInteger,
    String,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base, TenantMixin, TimestampMixin, UUIDMixin
from app.database.types import JSONBType, enum_type
from app.models.enums import AnswerReviewStatus, AnswerType, OnboardingStatus


class OnboardingSession(UUIDMixin, TenantMixin, TimestampMixin, Base):
    __tablename__ = "onboarding_sessions"
    __table_args__ = (
        CheckConstraint("tax_year BETWEEN 1900 AND 2100", name="valid_tax_year"),
        CheckConstraint("completion_percentage BETWEEN 0 AND 100", name="valid_completion"),
        Index("ix_onboarding_client_status", "firm_id", "client_id", "status"),
    )
    client_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("clients.id"))
    return_id: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("tax_returns.id"))
    tax_year: Mapped[int] = mapped_column(SmallInteger)
    status: Mapped[OnboardingStatus] = mapped_column(
        enum_type(OnboardingStatus, name="onboarding_status"), default=OnboardingStatus.NOT_STARTED
    )
    current_step_key: Mapped[str | None] = mapped_column(String(80))
    completion_percentage: Mapped[int] = mapped_column(SmallInteger, default=0)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    saved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    sections: Mapped[list["QuestionnaireSection"]] = relationship(
        back_populates="session",
        cascade="all, delete-orphan",
        order_by="QuestionnaireSection.section_order",
        lazy="selectin",
    )
    answers: Mapped[list["QuestionnaireAnswer"]] = relationship(
        back_populates="session", cascade="all, delete-orphan", lazy="selectin"
    )


class QuestionnaireSection(UUIDMixin, TenantMixin, TimestampMixin, Base):
    __tablename__ = "questionnaire_sections"
    __table_args__ = (
        UniqueConstraint(
            "firm_id", "onboarding_session_id", "section_key", name="uq_questionnaire_section_key"
        ),
        UniqueConstraint(
            "firm_id",
            "onboarding_session_id",
            "section_order",
            name="uq_questionnaire_section_order",
        ),
        CheckConstraint("section_order >= 0", name="nonnegative_order"),
    )
    onboarding_session_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("onboarding_sessions.id", ondelete="CASCADE")
    )
    section_key: Mapped[str] = mapped_column(String(80))
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None]
    section_order: Mapped[int] = mapped_column(SmallInteger)
    visibility_rules: Mapped[dict[str, object]] = mapped_column(JSONBType, default=dict)
    session: Mapped[OnboardingSession] = relationship(back_populates="sections", lazy="selectin")
    questions: Mapped[list["QuestionnaireQuestion"]] = relationship(
        back_populates="section",
        cascade="all, delete-orphan",
        order_by="QuestionnaireQuestion.question_order",
        lazy="selectin",
    )


class QuestionnaireQuestion(UUIDMixin, TenantMixin, TimestampMixin, Base):
    __tablename__ = "questionnaire_questions"
    __table_args__ = (
        UniqueConstraint(
            "firm_id", "section_id", "question_key", name="uq_questionnaire_question_key"
        ),
        UniqueConstraint(
            "firm_id", "section_id", "question_order", name="uq_questionnaire_question_order"
        ),
        CheckConstraint("question_order >= 0", name="nonnegative_order"),
    )
    section_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("questionnaire_sections.id", ondelete="CASCADE")
    )
    question_key: Mapped[str] = mapped_column(String(100))
    prompt: Mapped[str]
    help_text: Mapped[str | None]
    answer_type: Mapped[AnswerType] = mapped_column(enum_type(AnswerType, name="answer_type"))
    is_required: Mapped[bool] = mapped_column(Boolean, default=False)
    question_order: Mapped[int] = mapped_column(SmallInteger)
    options: Mapped[list[object]] = mapped_column(JSONBType, default=list)
    conditional_rules: Mapped[dict[str, object]] = mapped_column(JSONBType, default=dict)
    section: Mapped[QuestionnaireSection] = relationship(
        back_populates="questions", lazy="selectin"
    )
    answers: Mapped[list["QuestionnaireAnswer"]] = relationship(
        back_populates="question", lazy="selectin"
    )


class QuestionnaireAnswer(UUIDMixin, TenantMixin, TimestampMixin, Base):
    __tablename__ = "questionnaire_answers"
    __table_args__ = (
        UniqueConstraint(
            "firm_id", "onboarding_session_id", "question_id", name="uq_questionnaire_answer"
        ),
        CheckConstraint(
            "(CASE WHEN value_text IS NOT NULL THEN 1 ELSE 0 END + "
            "CASE WHEN value_number IS NOT NULL THEN 1 ELSE 0 END + "
            "CASE WHEN value_boolean IS NOT NULL THEN 1 ELSE 0 END + "
            "CASE WHEN value_date IS NOT NULL THEN 1 ELSE 0 END + "
            "CASE WHEN value_json IS NOT NULL THEN 1 ELSE 0 END) = 1",
            name="exactly_one_value",
        ),
        CheckConstraint("(reviewed_by IS NULL) = (reviewed_at IS NULL)", name="review_pair"),
    )
    onboarding_session_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("onboarding_sessions.id", ondelete="CASCADE")
    )
    question_id: Mapped[UUID] = mapped_column(Uuid, ForeignKey("questionnaire_questions.id"))
    answered_by: Mapped[UUID] = mapped_column(Uuid, ForeignKey("users.id"))
    value_text: Mapped[str | None]
    value_number: Mapped[Decimal | None] = mapped_column(Numeric(20, 4))
    value_boolean: Mapped[bool | None] = mapped_column(Boolean)
    value_date: Mapped[date | None] = mapped_column(Date)
    value_json: Mapped[dict[str, object] | list[object] | None] = mapped_column(JSONBType)
    review_status: Mapped[AnswerReviewStatus] = mapped_column(
        enum_type(AnswerReviewStatus, name="answer_review_status"),
        default=AnswerReviewStatus.NOT_REVIEWED,
    )
    reviewed_by: Mapped[UUID | None] = mapped_column(Uuid, ForeignKey("users.id"))
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    reviewer_note: Mapped[str | None]
    session: Mapped[OnboardingSession] = relationship(back_populates="answers", lazy="selectin")
    question: Mapped[QuestionnaireQuestion] = relationship(
        back_populates="answers", lazy="selectin"
    )
