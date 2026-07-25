from typing import Literal

from pydantic import BaseModel


class HealthData(BaseModel):
    status: Literal["healthy"]
    service: str
    environment: str


class ReadinessData(BaseModel):
    status: Literal["ready"]
    database: Literal["connected"]
    service: str


class VersionData(BaseModel):
    service: str
    version: str
    api_version: str


class PingData(BaseModel):
    reply: Literal["pong"]
