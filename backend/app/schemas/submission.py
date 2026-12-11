from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SubmissionCreate(BaseModel):
    source_code: str = Field(min_length=1, max_length=100000)
    language: str = Field(default="C++", min_length=1, max_length=40)


class SubmissionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    stage_id: int
    source_code: str
    language: str
    status: str
    feedback: str | None
    submitted_at: datetime


class AdminSubmissionOut(SubmissionOut):
    student_name: str
    student_email: str
    project_title: str
    challenge_title: str
    stage_title: str
    stage_position: int


class SubmissionEvaluation(BaseModel):
    status: Literal["accepted", "rejected", "error"]
    feedback: str | None = None
