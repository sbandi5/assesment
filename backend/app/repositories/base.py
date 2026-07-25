from typing import Generic, TypeVar

from sqlalchemy.ext.asyncio import AsyncSession

ModelT = TypeVar("ModelT")


class BaseRepository(Generic[ModelT]):
    """Shared session boundary for feature repositories.

    CRUD methods are intentionally deferred until business models exist.
    """

    def __init__(self, session: AsyncSession) -> None:
        self.session = session
