from typing import Annotated

from fastapi import Depends

from app.dependencies.database import DatabaseSession
from app.repositories.enterprise import EnterpriseRepository
from app.services.enterprise import EnterpriseService


def get_enterprise_service(session: DatabaseSession) -> EnterpriseService:
    return EnterpriseService(EnterpriseRepository(session))


EnterpriseServiceDependency = Annotated[EnterpriseService, Depends(get_enterprise_service)]
