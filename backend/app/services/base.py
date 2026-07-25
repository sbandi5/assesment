from typing import Generic, TypeVar

RepositoryT = TypeVar("RepositoryT")


class BaseService(Generic[RepositoryT]):
    """Dependency-injected base for future use-case services."""

    def __init__(self, repository: RepositoryT) -> None:
        self.repository = repository
