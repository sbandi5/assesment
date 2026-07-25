from fastapi import APIRouter, Request
from sqlalchemy import text

from app.config.settings import get_settings
from app.dependencies.database import DatabaseSession
from app.schemas.responses import APIResponse, success_response
from app.schemas.system import HealthData, PingData, ReadinessData, VersionData

router = APIRouter()
settings = get_settings()


@router.get("/health", response_model=APIResponse[HealthData])
async def health(request: Request) -> APIResponse[HealthData]:
    return success_response(
        message="Service is healthy.",
        data=HealthData(
            status="healthy",
            service=settings.app_name,
            environment=settings.app_env,
        ),
        request_id=request.state.request_id,
    )


@router.get(
    "/health/ready",
    response_model=APIResponse[ReadinessData],
    summary="Check service and database readiness",
    responses={
        500: {"description": "Database connectivity failed."},
        503: {"description": "Service is not ready."},
    },
)
async def readiness(request: Request, session: DatabaseSession) -> APIResponse[ReadinessData]:
    await session.execute(text("SELECT 1"))
    return success_response(
        message="Service is ready.",
        data=ReadinessData(
            status="ready",
            database="connected",
            service=settings.app_name,
        ),
        request_id=request.state.request_id,
    )


@router.get("/version", response_model=APIResponse[VersionData])
async def version(request: Request) -> APIResponse[VersionData]:
    return success_response(
        message="Version information retrieved.",
        data=VersionData(
            service=settings.app_name,
            version=settings.app_version,
            api_version="v1",
        ),
        request_id=request.state.request_id,
    )


@router.get("/ping", response_model=APIResponse[PingData])
async def ping(request: Request) -> APIResponse[PingData]:
    return success_response(
        message="Service responded.",
        data=PingData(reply="pong"),
        request_id=request.state.request_id,
    )
