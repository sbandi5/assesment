from typing import Annotated, Any
from uuid import UUID

from fastapi import APIRouter, Query, Request, status

from app.dependencies.enterprise import EnterpriseServiceDependency
from app.schemas.enterprise import (
    AIConfidenceStatistics,
    AIProcessingRunCreate,
    AIProcessingRunResponse,
    AIProcessingRunUpdate,
    AIRunListFilters,
    BulkUpdateResult,
    ClientListFilters,
    ClientResponse,
    DashboardFilters,
    DashboardResponse,
    FirmScope,
    MarkAllNotificationsRead,
    NotificationListFilters,
    NotificationResponse,
    RecommendationListFilters,
    RecommendationSummaryResponse,
    ReturnListFilters,
    ReturnStatistics,
    StatisticsOverview,
    TaskCreate,
    TaskListFilters,
    TaskResponse,
    TaskUpdate,
    TaxReturnResponse,
)
from app.schemas.responses import APIResponse, ResponseMetadata, success_response

router = APIRouter()
ERROR_RESPONSES: dict[int | str, dict[str, Any]] = {
    404: {"description": "Resource not found."},
    409: {"description": "Request conflicts with current resource state."},
    422: {"description": "Request validation failed."},
    500: {"description": "Unexpected server error."},
}


def paginated_metadata(request_id: str, page: int, page_size: int, total: int) -> ResponseMetadata:
    return ResponseMetadata(
        request_id=request_id,
        pagination={
            "page": page,
            "page_size": page_size,
            "total": total,
            "total_pages": (total + page_size - 1) // page_size,
        },
    )


@router.get(
    "/clients",
    response_model=APIResponse[list[ClientResponse]],
    summary="List clients",
    description="Returns tenant-scoped clients with search, filtering, sorting, and pagination.",
    responses=ERROR_RESPONSES,
)
async def list_clients(
    request: Request,
    service: EnterpriseServiceDependency,
    filters: ClientListFilters,
) -> APIResponse[list[ClientResponse]]:
    page = await service.list_clients(filters)
    return success_response(
        message="Clients retrieved.",
        data=[ClientResponse.model_validate(item) for item in page.items],
        metadata=paginated_metadata(
            request.state.request_id, filters.page, filters.page_size, page.total
        ),
    )


@router.get(
    "/returns",
    response_model=APIResponse[list[TaxReturnResponse]],
    summary="List tax returns",
    description="Returns tenant-scoped tax returns with filtering, sorting, and pagination.",
    responses=ERROR_RESPONSES,
)
async def list_returns(
    request: Request,
    service: EnterpriseServiceDependency,
    filters: ReturnListFilters,
) -> APIResponse[list[TaxReturnResponse]]:
    page = await service.list_returns(filters)
    return success_response(
        message="Tax returns retrieved.",
        data=[TaxReturnResponse.model_validate(item) for item in page.items],
        metadata=paginated_metadata(
            request.state.request_id, filters.page, filters.page_size, page.total
        ),
    )


@router.get(
    "/statistics/overview",
    response_model=APIResponse[StatisticsOverview],
    summary="Get platform overview statistics",
    responses=ERROR_RESPONSES,
)
async def overview_statistics(
    request: Request,
    service: EnterpriseServiceDependency,
    scope: FirmScope,
    recipient_id: Annotated[UUID | None, Query()] = None,
) -> APIResponse[StatisticsOverview]:
    data = await service.overview(scope.firm_id, recipient_id)
    return success_response(
        message="Overview statistics retrieved.",
        data=data,
        request_id=request.state.request_id,
    )


@router.get(
    "/statistics/returns",
    response_model=APIResponse[ReturnStatistics],
    summary="Get return statistics",
    responses=ERROR_RESPONSES,
)
async def return_statistics(
    request: Request,
    service: EnterpriseServiceDependency,
    scope: FirmScope,
    tax_year: Annotated[int | None, Query(ge=1900, le=2100)] = None,
) -> APIResponse[ReturnStatistics]:
    data = await service.return_statistics(scope.firm_id, tax_year)
    return success_response(
        message="Return statistics retrieved.",
        data=data,
        request_id=request.state.request_id,
    )


@router.get(
    "/statistics/ai-confidence",
    response_model=APIResponse[AIConfidenceStatistics],
    summary="Get AI confidence distribution",
    responses=ERROR_RESPONSES,
)
async def ai_confidence_statistics(
    request: Request,
    service: EnterpriseServiceDependency,
    scope: FirmScope,
) -> APIResponse[AIConfidenceStatistics]:
    data = await service.confidence_statistics(scope.firm_id)
    return success_response(
        message="AI confidence statistics retrieved.",
        data=data,
        request_id=request.state.request_id,
    )


@router.get(
    "/dashboard",
    response_model=APIResponse[DashboardResponse],
    summary="Get dashboard data",
    description="Aggregates KPI counts, charts, upcoming tasks, and recent notifications.",
    responses=ERROR_RESPONSES,
)
async def dashboard(
    request: Request,
    service: EnterpriseServiceDependency,
    filters: DashboardFilters,
) -> APIResponse[DashboardResponse]:
    data = await service.dashboard(filters)
    return success_response(
        message="Dashboard retrieved.", data=data, request_id=request.state.request_id
    )


@router.get(
    "/tasks",
    response_model=APIResponse[list[TaskResponse]],
    summary="List tasks",
    description="Filters and paginates tenant tasks, including overdue work.",
    responses=ERROR_RESPONSES,
)
async def list_tasks(
    request: Request,
    service: EnterpriseServiceDependency,
    filters: TaskListFilters,
) -> APIResponse[list[TaskResponse]]:
    page = await service.list_tasks(filters)
    return success_response(
        message="Tasks retrieved.",
        data=[TaskResponse.model_validate(item) for item in page.items],
        metadata=paginated_metadata(
            request.state.request_id, filters.page, filters.page_size, page.total
        ),
    )


@router.post(
    "/tasks",
    response_model=APIResponse[TaskResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a task",
    responses=ERROR_RESPONSES,
)
async def create_task(
    payload: TaskCreate,
    request: Request,
    service: EnterpriseServiceDependency,
) -> APIResponse[TaskResponse]:
    task = await service.create_task(payload)
    return success_response(
        message="Task created.",
        data=TaskResponse.model_validate(task),
        request_id=request.state.request_id,
    )


@router.get(
    "/tasks/{task_id}",
    response_model=APIResponse[TaskResponse],
    summary="Get a task",
    responses=ERROR_RESPONSES,
)
async def get_task(
    task_id: UUID,
    request: Request,
    service: EnterpriseServiceDependency,
    firm_id: Annotated[UUID, Query()],
) -> APIResponse[TaskResponse]:
    task = await service.get_task(task_id, firm_id)
    return success_response(
        message="Task retrieved.",
        data=TaskResponse.model_validate(task),
        request_id=request.state.request_id,
    )


@router.patch(
    "/tasks/{task_id}",
    response_model=APIResponse[TaskResponse],
    summary="Update a task",
    responses=ERROR_RESPONSES,
)
async def update_task(
    task_id: UUID,
    payload: TaskUpdate,
    request: Request,
    service: EnterpriseServiceDependency,
    firm_id: Annotated[UUID, Query()],
) -> APIResponse[TaskResponse]:
    task = await service.update_task(task_id, firm_id, payload)
    return success_response(
        message="Task updated.",
        data=TaskResponse.model_validate(task),
        request_id=request.state.request_id,
    )


@router.delete(
    "/tasks/{task_id}",
    response_model=APIResponse[dict[str, bool]],
    summary="Soft-delete a task",
    responses=ERROR_RESPONSES,
)
async def delete_task(
    task_id: UUID,
    request: Request,
    service: EnterpriseServiceDependency,
    firm_id: Annotated[UUID, Query()],
) -> APIResponse[dict[str, bool]]:
    await service.delete_task(task_id, firm_id)
    return success_response(
        message="Task deleted.",
        data={"deleted": True},
        request_id=request.state.request_id,
    )


@router.get(
    "/notifications",
    response_model=APIResponse[list[NotificationResponse]],
    summary="List notifications",
    description="Lists a recipient's notifications with unread and event-type filters.",
    responses=ERROR_RESPONSES,
)
async def list_notifications(
    request: Request,
    service: EnterpriseServiceDependency,
    filters: NotificationListFilters,
) -> APIResponse[list[NotificationResponse]]:
    page = await service.list_notifications(filters)
    return success_response(
        message="Notifications retrieved.",
        data=[NotificationResponse.model_validate(item) for item in page.items],
        metadata=paginated_metadata(
            request.state.request_id, filters.page, filters.page_size, page.total
        ),
    )


@router.get(
    "/notifications/{notification_id}",
    response_model=APIResponse[NotificationResponse],
    summary="Get a notification",
    responses=ERROR_RESPONSES,
)
async def get_notification(
    notification_id: UUID,
    request: Request,
    service: EnterpriseServiceDependency,
    firm_id: Annotated[UUID, Query()],
    recipient_id: Annotated[UUID, Query()],
) -> APIResponse[NotificationResponse]:
    notification = await service.get_notification(notification_id, firm_id, recipient_id)
    return success_response(
        message="Notification retrieved.",
        data=NotificationResponse.model_validate(notification),
        request_id=request.state.request_id,
    )


@router.post(
    "/notifications/{notification_id}/read",
    response_model=APIResponse[NotificationResponse],
    summary="Mark a notification as read",
    responses=ERROR_RESPONSES,
)
async def mark_notification_read(
    notification_id: UUID,
    request: Request,
    service: EnterpriseServiceDependency,
    firm_id: Annotated[UUID, Query()],
    recipient_id: Annotated[UUID, Query()],
) -> APIResponse[NotificationResponse]:
    notification = await service.mark_notification_read(notification_id, firm_id, recipient_id)
    return success_response(
        message="Notification marked as read.",
        data=NotificationResponse.model_validate(notification),
        request_id=request.state.request_id,
    )


@router.post(
    "/notifications/read-all",
    response_model=APIResponse[BulkUpdateResult],
    summary="Mark all matching notifications as read",
    responses=ERROR_RESPONSES,
)
async def mark_all_notifications_read(
    payload: MarkAllNotificationsRead,
    request: Request,
    service: EnterpriseServiceDependency,
) -> APIResponse[BulkUpdateResult]:
    result = await service.mark_all_notifications_read(payload)
    return success_response(
        message="Notifications marked as read.",
        data=result,
        request_id=request.state.request_id,
    )


@router.delete(
    "/notifications/{notification_id}",
    response_model=APIResponse[dict[str, bool]],
    summary="Delete a notification",
    responses=ERROR_RESPONSES,
)
async def delete_notification(
    notification_id: UUID,
    request: Request,
    service: EnterpriseServiceDependency,
    firm_id: Annotated[UUID, Query()],
    recipient_id: Annotated[UUID, Query()],
) -> APIResponse[dict[str, bool]]:
    await service.delete_notification(notification_id, firm_id, recipient_id)
    return success_response(
        message="Notification deleted.",
        data={"deleted": True},
        request_id=request.state.request_id,
    )


@router.get(
    "/ai/processing-runs",
    response_model=APIResponse[list[AIProcessingRunResponse]],
    summary="List AI processing runs",
    responses=ERROR_RESPONSES,
)
async def list_ai_runs(
    request: Request,
    service: EnterpriseServiceDependency,
    filters: AIRunListFilters,
) -> APIResponse[list[AIProcessingRunResponse]]:
    page = await service.list_ai_runs(filters)
    return success_response(
        message="AI processing runs retrieved.",
        data=[AIProcessingRunResponse.model_validate(item) for item in page.items],
        metadata=paginated_metadata(
            request.state.request_id, filters.page, filters.page_size, page.total
        ),
    )


@router.post(
    "/ai/processing-runs",
    response_model=APIResponse[AIProcessingRunResponse],
    status_code=status.HTTP_202_ACCEPTED,
    summary="Queue an AI processing run",
    description="Creates a queued processing record; execution remains adapter-driven.",
    responses=ERROR_RESPONSES,
)
async def create_ai_run(
    payload: AIProcessingRunCreate,
    request: Request,
    service: EnterpriseServiceDependency,
) -> APIResponse[AIProcessingRunResponse]:
    run = await service.create_ai_run(payload)
    return success_response(
        message="AI processing run queued.",
        data=AIProcessingRunResponse.model_validate(run),
        request_id=request.state.request_id,
    )


@router.get(
    "/ai/processing-runs/{run_id}",
    response_model=APIResponse[AIProcessingRunResponse],
    summary="Get an AI processing run",
    responses=ERROR_RESPONSES,
)
async def get_ai_run(
    run_id: UUID,
    request: Request,
    service: EnterpriseServiceDependency,
    firm_id: Annotated[UUID, Query()],
) -> APIResponse[AIProcessingRunResponse]:
    run = await service.get_ai_run(run_id, firm_id)
    return success_response(
        message="AI processing run retrieved.",
        data=AIProcessingRunResponse.model_validate(run),
        request_id=request.state.request_id,
    )


@router.patch(
    "/ai/processing-runs/{run_id}",
    response_model=APIResponse[AIProcessingRunResponse],
    summary="Update AI processing state",
    responses=ERROR_RESPONSES,
)
async def update_ai_run(
    run_id: UUID,
    payload: AIProcessingRunUpdate,
    request: Request,
    service: EnterpriseServiceDependency,
    firm_id: Annotated[UUID, Query()],
) -> APIResponse[AIProcessingRunResponse]:
    run = await service.update_ai_run(run_id, firm_id, payload)
    return success_response(
        message="AI processing run updated.",
        data=AIProcessingRunResponse.model_validate(run),
        request_id=request.state.request_id,
    )


@router.get(
    "/recommendations",
    response_model=APIResponse[list[RecommendationSummaryResponse]],
    summary="List AI recommendations",
    description="Filters recommendations by state, risk, confidence, category, and parent records.",
    responses=ERROR_RESPONSES,
)
async def list_recommendations(
    request: Request,
    service: EnterpriseServiceDependency,
    filters: RecommendationListFilters,
) -> APIResponse[list[RecommendationSummaryResponse]]:
    page = await service.list_recommendations(filters)
    return success_response(
        message="Recommendations retrieved.",
        data=[RecommendationSummaryResponse.model_validate(item) for item in page.items],
        metadata=paginated_metadata(
            request.state.request_id, filters.page, filters.page_size, page.total
        ),
    )


@router.get(
    "/recommendations/{recommendation_id}",
    response_model=APIResponse[RecommendationSummaryResponse],
    summary="Get an AI recommendation",
    responses=ERROR_RESPONSES,
)
async def get_recommendation(
    recommendation_id: UUID,
    request: Request,
    service: EnterpriseServiceDependency,
    firm_id: Annotated[UUID, Query()],
) -> APIResponse[RecommendationSummaryResponse]:
    recommendation = await service.get_recommendation(recommendation_id, firm_id)
    return success_response(
        message="Recommendation retrieved.",
        data=RecommendationSummaryResponse.model_validate(recommendation),
        request_id=request.state.request_id,
    )
