from datetime import UTC, datetime
from uuid import UUID

from app.core.exceptions import ConflictError, NotFoundError, ValidationError
from app.models.activity import Notification
from app.models.ai import AIProcessingRun, AIRecommendation
from app.models.client import Client
from app.models.enums import AIRunState, TaskStatus
from app.models.tax_return import TaxReturn
from app.models.workflow import Task
from app.repositories.enterprise import EnterpriseRepository, Page
from app.schemas.enterprise import (
    AIConfidenceStatistics,
    AIProcessingRunCreate,
    AIProcessingRunUpdate,
    AIRunListQuery,
    BulkUpdateResult,
    ClientListQuery,
    ConfidenceBucket,
    DashboardQuery,
    DashboardResponse,
    MarkAllNotificationsRead,
    NotificationListQuery,
    NotificationResponse,
    RecommendationListQuery,
    ReturnListQuery,
    ReturnStatistics,
    StatisticsOverview,
    StatusCount,
    TaskCreate,
    TaskListQuery,
    TaskResponse,
    TaskUpdate,
)
from app.services.base import BaseService


class EnterpriseService(BaseService[EnterpriseRepository]):
    async def list_clients(self, filters: ClientListQuery) -> Page[Client]:
        return await self.repository.list_clients(filters)

    async def list_returns(self, filters: ReturnListQuery) -> Page[TaxReturn]:
        return await self.repository.list_returns(filters)

    async def list_tasks(self, filters: TaskListQuery) -> Page[Task]:
        return await self.repository.list_tasks(filters)

    async def get_task(self, task_id: UUID, firm_id: UUID) -> Task:
        task = await self.repository.get_task(task_id, firm_id)
        if task is None:
            raise NotFoundError("Task not found.", details={"task_id": str(task_id)})
        return task

    async def create_task(self, payload: TaskCreate) -> Task:
        task = await self.repository.create_task(payload.model_dump())
        await self.repository.commit()
        return task

    async def update_task(self, task_id: UUID, firm_id: UUID, payload: TaskUpdate) -> Task:
        task = await self.get_task(task_id, firm_id)
        values = payload.model_dump(exclude_none=True)
        for field, value in values.items():
            setattr(task, field, value)
        if payload.status == TaskStatus.COMPLETED:
            task.completed_at = datetime.now(UTC)
        elif payload.status is not None:
            task.completed_at = None
        if task.is_blocking and not task.blocking_reason:
            raise ValidationError("blocking_reason is required for blocking tasks.")
        if not task.is_blocking:
            task.blocking_reason = None
        await self.repository.save_task(task)
        await self.repository.commit()
        return task

    async def delete_task(self, task_id: UUID, firm_id: UUID) -> None:
        task = await self.get_task(task_id, firm_id)
        await self.repository.delete_task(task)
        await self.repository.commit()

    async def list_notifications(self, filters: NotificationListQuery) -> Page[Notification]:
        return await self.repository.list_notifications(filters)

    async def get_notification(
        self, notification_id: UUID, firm_id: UUID, recipient_id: UUID
    ) -> Notification:
        notification = await self.repository.get_notification(
            notification_id, firm_id, recipient_id
        )
        if notification is None:
            raise NotFoundError(
                "Notification not found.",
                details={"notification_id": str(notification_id)},
            )
        return notification

    async def mark_notification_read(
        self, notification_id: UUID, firm_id: UUID, recipient_id: UUID
    ) -> Notification:
        notification = await self.get_notification(notification_id, firm_id, recipient_id)
        notification.read_at = notification.read_at or datetime.now(UTC)
        await self.repository.commit()
        return notification

    async def mark_all_notifications_read(
        self, payload: MarkAllNotificationsRead
    ) -> BulkUpdateResult:
        count = await self.repository.mark_notifications_read(
            payload.firm_id, payload.recipient_id, payload.event_type
        )
        await self.repository.commit()
        return BulkUpdateResult(updated=count)

    async def delete_notification(
        self, notification_id: UUID, firm_id: UUID, recipient_id: UUID
    ) -> None:
        notification = await self.get_notification(notification_id, firm_id, recipient_id)
        await self.repository.delete_notification(notification)
        await self.repository.commit()

    async def list_ai_runs(self, filters: AIRunListQuery) -> Page[AIProcessingRun]:
        return await self.repository.list_ai_runs(filters)

    async def get_ai_run(self, run_id: UUID, firm_id: UUID) -> AIProcessingRun:
        run = await self.repository.get_ai_run(run_id, firm_id)
        if run is None:
            raise NotFoundError("AI processing run not found.", details={"run_id": str(run_id)})
        return run

    async def create_ai_run(self, payload: AIProcessingRunCreate) -> AIProcessingRun:
        values = payload.model_dump()
        values["state"] = AIRunState.QUEUED
        run = await self.repository.create_ai_run(values)
        await self.repository.commit()
        return run

    async def update_ai_run(
        self, run_id: UUID, firm_id: UUID, payload: AIProcessingRunUpdate
    ) -> AIProcessingRun:
        run = await self.get_ai_run(run_id, firm_id)
        terminal = {AIRunState.COMPLETED, AIRunState.FAILED, AIRunState.CANCELLED}
        if run.state in terminal and payload.state != run.state:
            raise ConflictError(
                "A terminal AI processing run cannot transition.",
                details={"run_id": str(run_id), "state": run.state.value},
            )
        if payload.state == AIRunState.RUNNING and run.started_at is None:
            run.started_at = datetime.now(UTC)
        if payload.state in terminal:
            run.completed_at = datetime.now(UTC)
        run.state = payload.state
        if payload.output_metadata is not None:
            run.output_metadata = payload.output_metadata
        run.error_code = payload.error_code
        run.error_details = payload.error_details
        await self.repository.save_ai_run(run)
        await self.repository.commit()
        return run

    async def list_recommendations(
        self, filters: RecommendationListQuery
    ) -> Page[AIRecommendation]:
        return await self.repository.list_recommendations(filters)

    async def get_recommendation(self, recommendation_id: UUID, firm_id: UUID) -> AIRecommendation:
        recommendation = await self.repository.get_recommendation(recommendation_id, firm_id)
        if recommendation is None:
            raise NotFoundError(
                "Recommendation not found.",
                details={"recommendation_id": str(recommendation_id)},
            )
        return recommendation

    async def overview(self, firm_id: UUID, recipient_id: UUID | None = None) -> StatisticsOverview:
        return StatisticsOverview(**await self.repository.overview_counts(firm_id, recipient_id))

    async def return_statistics(
        self, firm_id: UUID, tax_year: int | None = None
    ) -> ReturnStatistics:
        total, average, statuses, years = await self.repository.return_statistics(firm_id, tax_year)
        return ReturnStatistics(
            total=total,
            average_progress=round(average, 2),
            by_status=[StatusCount(status=status, count=count) for status, count in statuses],
            by_tax_year=[StatusCount(status=year, count=count) for year, count in years],
        )

    async def confidence_statistics(self, firm_id: UUID) -> AIConfidenceStatistics:
        total, average, buckets = await self.repository.confidence_statistics(firm_id)
        return AIConfidenceStatistics(
            total=total,
            average_confidence=round(average, 4) if average is not None else None,
            buckets=[
                ConfidenceBucket(
                    label=label,
                    minimum=minimum,
                    maximum=maximum,
                    count=count,
                )
                for label, minimum, maximum, count in buckets
            ],
        )

    async def dashboard(self, filters: DashboardQuery) -> DashboardResponse:
        overview = await self.overview(filters.firm_id, filters.assignee_id)
        return_stats = await self.return_statistics(filters.firm_id, filters.tax_year)
        confidence = await self.confidence_statistics(filters.firm_id)
        tasks = await self.repository.dashboard_tasks(filters.firm_id, filters.assignee_id)
        notifications = await self.repository.dashboard_notifications(
            filters.firm_id, filters.assignee_id
        )
        return DashboardResponse(
            overview=overview,
            return_statuses=return_stats.by_status,
            confidence_distribution=confidence.buckets,
            upcoming_tasks=[TaskResponse.model_validate(task) for task in tasks],
            recent_notifications=[
                NotificationResponse.model_validate(item) for item in notifications
            ],
        )
