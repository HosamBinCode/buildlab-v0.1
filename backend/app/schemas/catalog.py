from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    slug: str


class ResourceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    url: str
    resource_type: str


class StageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    challenge_id: int
    position: int
    title: str
    slug: str
    instructions: str
    difficulty: str
    resources: list[ResourceOut] = Field(default_factory=list)


class ChallengeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    project_id: int
    title: str
    slug: str
    description: str
    language: str
    stages: list[StageOut] = Field(default_factory=list)


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    slug: str
    summary: str
    description: str
    difficulty: str
    language: str
    category: CategoryOut
    stage_count: int = 0
    challenge_slug: Optional[str] = None


class ProjectCreate(BaseModel):
    title: str
    slug: str
    summary: str
    description: str = ""
    difficulty: str = "beginner"
    language: str = "C++"
    category_id: int
    is_published: bool = False


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    description: Optional[str] = None
    difficulty: Optional[str] = None
    language: Optional[str] = None
    category_id: Optional[int] = None
    is_published: Optional[bool] = None


class ChallengeCreate(BaseModel):
    project_id: int = Field(gt=0)
    title: str = Field(min_length=2, max_length=160)
    slug: str = Field(min_length=2, max_length=180)
    description: str = ""
    language: str = "C++"


class StageCreate(BaseModel):
    challenge_id: int = Field(gt=0)
    position: int = Field(gt=0)
    title: str = Field(min_length=2, max_length=160)
    slug: str = Field(min_length=2, max_length=180)
    instructions: str = Field(min_length=1)
    difficulty: str = "easy"
    is_published: bool = True


class ResourceCreate(BaseModel):
    stage_id: int = Field(gt=0)
    title: str = Field(min_length=2, max_length=160)
    url: str = Field(min_length=8, max_length=1000)
    resource_type: str = "documentation"
