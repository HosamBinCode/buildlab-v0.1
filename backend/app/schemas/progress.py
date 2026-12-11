from datetime import datetime

from pydantic import BaseModel


class StageProgressOut(BaseModel):
    id: int | None
    stage_id: int
    title: str
    position: int
    status: str
    started_at: datetime | None
    completed_at: datetime | None


class ProjectProgressOut(BaseModel):
    project_id: int
    project_title: str
    total_stages: int
    completed_stages: int
    progress_percent: float
    stages: list[StageProgressOut]
