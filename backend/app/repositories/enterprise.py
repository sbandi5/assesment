from dataclasses import dataclass
from datetime import UTC, datetime
from decimal import Decimal
from typing import Any, Generic, TypeVar, cast
from uuid import UUID

from sqlalchemy import asc, desc, func, or_, select, update
from sqlalchemy.sql.elements import ColumnElement

from app.models.activity import Notification
from app.models.ai import AIProcessingRun, AIRecommendation
from app.models.client import Client
from app.models.document import Document
from app.models.enums import (
    AIRunState,
    RecommendationStatus,
    TaskStatus,
)
from app.models.tax_return import TaxReturn
from app.models.workflow import Task
from app.repositories.base import BaseRepository
from app.schemas.enterprise import (
    AIRunListQuery,
    ClientListQuery,
    NotificationListQuery,
    RecommendationListQuery,
    ReturnListQuery,
    SortDirection,
    TaskListQuery,
)

ModelT = TypeVar("ModelT")


@dataclass(frozen=True)
class Page(Generic[ModelT]):
    items: list[ModelT]
    total: int


def _sort(column: Any, direction: SortDirection) -> Any:
    return asc(column) if direction == SortDirection.ASC else desc(column)


class EnterpriseRepository(BaseRepository[object]):
    async def list_clients(self, filters: ClientListQuery) -> Page[Client]:
        predicates: list[ColumnElement[bool]] = [
            Client.firm_id == filters.firm_id,
            Client.deleted_at.is_(None),
        ]
        if filters.search:
            needle = f"%{filters.search.strip()}%"
            predicates.append(
                or_(Client.display_name.ilike(needle), Client.client_code.ilike(needle))
            )
        if filters.status:
            predicates.append(Client.status == filters.status)
        if filters.client_type:
            predicates.append(Client.client_type == filters.client_type)
        columns = {
            "display_name": Client.display_name,
            "client_code": Client.client_code,
            "status": Client.status,
            "created_at": Client.created_at,
            "updated_at": Client.updated_at,
        }
        return await self._page(
            Client,
            predicates,
            _sort(columns[filters.sort_by], filters.sort_direction),
            filters.page,
            filters.page_size,
        )

    async def list_returns(self, filters: ReturnListQuery) -> Page[TaxReturn]:
        predicates: list[ColumnElement[bool]] = [
            TaxReturn.firm_id == filters.firm_id,
            TaxReturn.deleted_at.is_(None),
        ]
        if filters.client_id:
            predicates.append(TaxReturn.client_id == filters.client_id)
        if filters.tax_year:
            predicates.append(TaxReturn.tax_year == filters.tax_year)
        if filters.status:
            predicates.append(TaxReturn.current_status == filters.status)
        if filters.return_type:
            predicates.append(TaxReturn.return_type == filters.return_type)
        if filters.priority:
            predicates.append(TaxReturn.priority == filters.priority)
        columns = {
            "tax_year": TaxReturn.tax_year,
            "current_status": TaxReturn.current_status,
            "priority": TaxReturn.priority,
            "filing_deadline": TaxReturn.filing_deadline,
            "created_at": TaxReturn.created_at,
            "updated_at": TaxReturn.updated_at,
        }
        return await self._page(
            TaxReturn,
            predicates,
            _sort(columns[filters.sort_by], filters.sort_direction),
            filters.page,
            filters.page_size,
        )

    async def list_tasks(self, filters: TaskListQuery) -> Page[Task]:
        predicates: list[ColumnElement[bool]] = [
            Task.firm_id == filters.firm_id,
            Task.deleted_at.is_(None),
        ]
        if filters.search:
            needle = f"%{filters.search.strip()}%"
            predicates.append(or_(Task.title.ilike(needle), Task.description.ilike(needle)))
        if filters.status:
            predicates.append(Task.status == filters.status)
        if filters.priority:
            predicates.append(Task.priority == filters.priority)
        if filters.assignee_id:
            predicates.append(Task.assignee_id == filters.assignee_id)
        if filters.client_id:
            predicates.append(Task.client_id == filters.client_id)
        if filters.return_id:
            predicates.append(Task.return_id == filters.return_id)
        if filters.overdue is True:
            predicates.extend(
                [
                    Task.due_at < datetime.now(UTC),
                    Task.status.notin_([TaskStatus.COMPLETED, TaskStatus.CANCELLED]),
                ]
            )
        elif filters.overdue is False:
            predicates.append(or_(Task.due_at.is_(None), Task.due_at >= datetime.now(UTC)))
        columns = {
            "title": Task.title,
            "status": Task.status,
            "priority": Task.priority,
            "due_at": Task.due_at,
            "created_at": Task.created_at,
            "updated_at": Task.updated_at,
        }
        return await self._page(
            Task,
            predicates,
            _sort(columns[filters.sort_by], filters.sort_direction),
            filters.page,
            filters.page_size,
        )

    async def get_task(self, task_id: UUID, firm_id: UUID) -> Task | None:
        return cast(
            Task | None,
            await self.session.scalar(
                select(Task).where(
                    Task.id == task_id,
                    Task.firm_id == firm_id,
                    Task.deleted_at.is_(None),
                )
            ),
        )

    async def create_task(self, values: dict[str, object]) -> Task:
        task = Task(**values)
        self.session.add(task)
        await self.session.flush()
        return task

    async def save_task(self, task: Task) -> Task:
        self.session.add(task)
        await self.session.flush()
        return task

    async def delete_task(self, task: Task) -> None:
        task.deleted_at = datetime.now(UTC)
        await self.session.flush()

    async def list_notifications(self, filters: NotificationListQuery) -> Page[Notification]:
        predicates: list[ColumnElement[bool]] = [
            Notification.firm_id == filters.firm_id,
            Notification.recipient_id == filters.recipient_id,
        ]
        if filters.unread_only:
            predicates.append(Notification.read_at.is_(None))
        if filters.event_type:
            predicates.append(Notification.event_type == filters.event_type)
        if filters.created_from:
            predicates.append(Notification.created_at >= filters.created_from)
        if filters.created_to:
            predicates.append(Notification.created_at <= filters.created_to)
        columns = {
            "created_at": Notification.created_at,
            "event_type": Notification.event_type,
            "read_at": Notification.read_at,
        }
        return await self._page(
            Notification,
            predicates,
            _sort(columns[filters.sort_by], filters.sort_direction),
            filters.page,
            filters.page_size,
        )

    async def get_notification(
        self, notification_id: UUID, firm_id: UUID, recipient_id: UUID
    ) -> Notification | None:
        return cast(
            Notification | None,
            await self.session.scalar(
                select(Notification).where(
                    Notification.id == notification_id,
                    Notification.firm_id == firm_id,
                    Notification.recipient_id == recipient_id,
                )
            ),
        )

    async def mark_notifications_read(
        self, firm_id: UUID, recipient_id: UUID, event_type: str | None = None
    ) -> int:
        predicates = [
            Notification.firm_id == firm_id,
            Notification.recipient_id == recipient_id,
            Notification.read_at.is_(None),
        ]
        if event_type:
            predicates.append(Notification.event_type == event_type)
        result = await self.session.execute(
            update(Notification).where(*predicates).values(read_at=datetime.now(UTC))
        )
        return int(getattr(result, "rowcount", 0) or 0)

    async def delete_notification(self, notification: Notification) -> None:
        await self.session.delete(notification)
        await self.session.flush()

    async def list_ai_runs(self, filters: AIRunListQuery) -> Page[AIProcessingRun]:
        predicates: list[ColumnElement[bool]] = [AIProcessingRun.firm_id == filters.firm_id]
        if filters.state:
            predicates.append(AIProcessingRun.state == filters.state)
        if filters.processing_type:
            predicates.append(AIProcessingRun.processing_type == filters.processing_type)
        if filters.return_id:
            predicates.append(AIProcessingRun.return_id == filters.return_id)
        if filters.document_id:
            predicates.append(AIProcessingRun.document_id == filters.document_id)
        columns = {
            "created_at": AIProcessingRun.created_at,
            "state": AIProcessingRun.state,
            "processing_type": AIProcessingRun.processing_type,
            "completed_at": AIProcessingRun.completed_at,
        }
        return await self._page(
            AIProcessingRun,
            predicates,
            _sort(columns[filters.sort_by], filters.sort_direction),
            filters.page,
            filters.page_size,
        )

    async def get_ai_run(self, run_id: UUID, firm_id: UUID) -> AIProcessingRun | None:
        return cast(
            AIProcessingRun | None,
            await self.session.scalar(
                select(AIProcessingRun).where(
                    AIProcessingRun.id == run_id,
                    AIProcessingRun.firm_id == firm_id,
                )
            ),
        )

    async def create_ai_run(self, values: dict[str, object]) -> AIProcessingRun:
        run = AIProcessingRun(**values)
        self.session.add(run)
        await self.session.flush()
        return run

    async def save_ai_run(self, run: AIProcessingRun) -> AIProcessingRun:
        self.session.add(run)
        await self.session.flush()
        return run

    async def list_recommendations(
        self, filters: RecommendationListQuery
    ) -> Page[AIRecommendation]:
        predicates: list[ColumnElement[bool]] = [AIRecommendation.firm_id == filters.firm_id]
        if filters.status:
            predicates.append(AIRecommendation.status == filters.status)
        if filters.risk_level:
            predicates.append(AIRecommendation.risk_level == filters.risk_level)
        if filters.return_id:
            predicates.append(AIRecommendation.return_id == filters.return_id)
        if filters.document_id:
            predicates.append(AIRecommendation.document_id == filters.document_id)
        if filters.min_confidence is not None:
            predicates.append(AIRecommendation.confidence_score >= filters.min_confidence)
        if filters.max_confidence is not None:
            predicates.append(AIRecommendation.confidence_score <= filters.max_confidence)
        if filters.category:
            predicates.append(AIRecommendation.category == filters.category)
        columns = {
            "created_at": AIRecommendation.created_at,
            "confidence_score": AIRecommendation.confidence_score,
            "risk_level": AIRecommendation.risk_level,
            "status": AIRecommendation.status,
        }
        return await self._page(
            AIRecommendation,
            predicates,
            _sort(columns[filters.sort_by], filters.sort_direction),
            filters.page,
            filters.page_size,
        )

    async def get_recommendation(
        self, recommendation_id: UUID, firm_id: UUID
    ) -> AIRecommendation | None:
        return cast(
            AIRecommendation | None,
            await self.session.scalar(
                select(AIRecommendation).where(
                    AIRecommendation.id == recommendation_id,
                    AIRecommendation.firm_id == firm_id,
                )
            ),
        )

    async def overview_counts(
        self, firm_id: UUID, recipient_id: UUID | None = None
    ) -> dict[str, int]:
        async def count(model: Any, *predicates: ColumnElement[bool]) -> int:
            value = await self.session.scalar(
                select(func.count()).select_from(model).where(*predicates)
            )
            return int(value or 0)

        notification_predicates: list[ColumnElement[bool]] = [
            Notification.firm_id == firm_id,
            Notification.read_at.is_(None),
        ]
        if recipient_id:
            notification_predicates.append(Notification.recipient_id == recipient_id)
        return {
            "clients": await count(Client, Client.firm_id == firm_id, Client.deleted_at.is_(None)),
            "documents": await count(
                Document, Document.firm_id == firm_id, Document.deleted_at.is_(None)
            ),
            "tax_returns": await count(
                TaxReturn, TaxReturn.firm_id == firm_id, TaxReturn.deleted_at.is_(None)
            ),
            "open_tasks": await count(
                Task,
                Task.firm_id == firm_id,
                Task.deleted_at.is_(None),
                Task.status.notin_([TaskStatus.COMPLETED, TaskStatus.CANCELLED]),
            ),
            "unread_notifications": await count(Notification, *notification_predicates),
            "pending_recommendations": await count(
                AIRecommendation,
                AIRecommendation.firm_id == firm_id,
                AIRecommendation.status == RecommendationStatus.PENDING_REVIEW,
            ),
            "running_ai_jobs": await count(
                AIProcessingRun,
                AIProcessingRun.firm_id == firm_id,
                AIProcessingRun.state.in_([AIRunState.QUEUED, AIRunState.RUNNING]),
            ),
        }

    async def return_statistics(
        self, firm_id: UUID, tax_year: int | None = None
    ) -> tuple[int, float, list[tuple[str, int]], list[tuple[str, int]]]:
        predicates: list[ColumnElement[bool]] = [
            TaxReturn.firm_id == firm_id,
            TaxReturn.deleted_at.is_(None),
        ]
        if tax_year:
            predicates.append(TaxReturn.tax_year == tax_year)
        total, average = (
            await self.session.execute(
                select(func.count(), func.avg(TaxReturn.progress_percentage)).where(*predicates)
            )
        ).one()
        status_rows = (
            await self.session.execute(
                select(TaxReturn.current_status, func.count())
                .where(*predicates)
                .group_by(TaxReturn.current_status)
                .order_by(TaxReturn.current_status)
            )
        ).all()
        year_rows = (
            await self.session.execute(
                select(TaxReturn.tax_year, func.count())
                .where(
                    TaxReturn.firm_id == firm_id,
                    TaxReturn.deleted_at.is_(None),
                )
                .group_by(TaxReturn.tax_year)
                .order_by(TaxReturn.tax_year.desc())
            )
        ).all()
        return (
            int(total or 0),
            float(average or 0),
            [(status.value, int(count)) for status, count in status_rows],
            [(str(year), int(count)) for year, count in year_rows],
        )

    async def confidence_statistics(
        self, firm_id: UUID
    ) -> tuple[int, float | None, list[tuple[str, Decimal, Decimal, int]]]:
        total, average = (
            await self.session.execute(
                select(func.count(), func.avg(AIRecommendation.confidence_score)).where(
                    AIRecommendation.firm_id == firm_id
                )
            )
        ).one()
        buckets = [
            ("Low", Decimal("0"), Decimal("0.5999")),
            ("Medium", Decimal("0.6"), Decimal("0.8499")),
            ("High", Decimal("0.85"), Decimal("1")),
        ]
        results: list[tuple[str, Decimal, Decimal, int]] = []
        for label, minimum, maximum in buckets:
            value = await self.session.scalar(
                select(func.count())
                .select_from(AIRecommendation)
                .where(
                    AIRecommendation.firm_id == firm_id,
                    AIRecommendation.confidence_score >= minimum,
                    AIRecommendation.confidence_score <= maximum,
                )
            )
            results.append((label, minimum, maximum, int(value or 0)))
        return int(total or 0), float(average) if average is not None else None, results

    async def dashboard_tasks(
        self, firm_id: UUID, assignee_id: UUID | None, limit: int = 5
    ) -> list[Task]:
        predicates: list[ColumnElement[bool]] = [
            Task.firm_id == firm_id,
            Task.deleted_at.is_(None),
            Task.status.notin_([TaskStatus.COMPLETED, TaskStatus.CANCELLED]),
        ]
        if assignee_id:
            predicates.append(Task.assignee_id == assignee_id)
        return list(
            (
                await self.session.scalars(
                    select(Task)
                    .where(*predicates)
                    .order_by(Task.due_at.asc().nulls_last(), Task.created_at.desc())
                    .limit(limit)
                )
            ).all()
        )

    async def dashboard_notifications(
        self, firm_id: UUID, recipient_id: UUID | None, limit: int = 5
    ) -> list[Notification]:
        predicates: list[ColumnElement[bool]] = [Notification.firm_id == firm_id]
        if recipient_id:
            predicates.append(Notification.recipient_id == recipient_id)
        return list(
            (
                await self.session.scalars(
                    select(Notification)
                    .where(*predicates)
                    .order_by(Notification.created_at.desc())
                    .limit(limit)
                )
            ).all()
        )

    async def commit(self) -> None:
        await self.session.commit()

    async def _page(
        self,
        model: Any,
        predicates: list[ColumnElement[bool]],
        ordering: Any,
        page: int,
        page_size: int,
    ) -> Page[Any]:
        total = await self.session.scalar(
            select(func.count()).select_from(model).where(*predicates)
        )
        items = list(
            (
                await self.session.scalars(
                    select(model)
                    .where(*predicates)
                    .order_by(ordering, model.id)
                    .offset((page - 1) * page_size)
                    .limit(page_size)
                )
            ).all()
        )
        return Page(items=items, total=int(total or 0))
