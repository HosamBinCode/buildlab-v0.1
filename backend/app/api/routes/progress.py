from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.deps import require_student
from app.db.session import get_db
from app.models.catalog import Project, Challenge, Stage
from app.models.progress import StageProgress
from app.models.user import User
from app.schemas.progress import ProjectProgressOut, StageProgressOut


router = APIRouter(
    prefix="/progress",
    tags=["Student Progress"],
    dependencies=[Depends(require_student)],
)


@router.post("/stages/{stage_id}/start", response_model=StageProgressOut)
def start_stage(
    stage_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_student),
):
    stage = db.scalar(
        select(Stage)
        .join(Challenge)
        .join(Project)
        .where(
            Stage.id == stage_id,
            Stage.is_published.is_(True),
            Project.is_published.is_(True),
        )
    )

    if stage is None:
        raise HTTPException(status_code=404, detail="Published stage not found")

    progress = db.scalar(
        select(StageProgress).where(
            StageProgress.user_id == current_user.id,
            StageProgress.stage_id == stage.id,
        )
    )

    if progress is None:
        progress = StageProgress(
            user_id=current_user.id,
            stage_id=stage.id,
            status="in_progress",
        )
        db.add(progress)
        db.commit()
        db.refresh(progress)

    return StageProgressOut(
        id=progress.id,
        stage_id=stage.id,
        title=stage.title,
        position=stage.position,
        status=progress.status,
        started_at=progress.started_at,
        completed_at=progress.completed_at,
    )


@router.get("/projects/{project_id}", response_model=ProjectProgressOut)
def get_project_progress(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_student),
):
    project = db.scalar(
        select(Project)
        .options(
            selectinload(Project.challenges).selectinload(Challenge.stages)
        )
        .where(
            Project.id == project_id,
            Project.is_published.is_(True),
        )
    )

    if project is None:
        raise HTTPException(status_code=404, detail="Published project not found")

    stages = [
        stage
        for challenge in project.challenges
        for stage in challenge.stages
        if stage.is_published
    ]

    stage_ids = [stage.id for stage in stages]

    progress_records = []
    if stage_ids:
        progress_records = db.scalars(
            select(StageProgress).where(
                StageProgress.user_id == current_user.id,
                StageProgress.stage_id.in_(stage_ids),
            )
        ).all()

    progress_by_stage = {
        record.stage_id: record for record in progress_records
    }

    completed_count = sum(
        1
        for record in progress_records
        if record.status == "completed"
    )

    total_count = len(stages)
    percent = (
        round((completed_count / total_count) * 100, 2)
        if total_count
        else 0.0
    )

    stage_results = []

    for stage in stages:
        record = progress_by_stage.get(stage.id)

        stage_results.append(
            StageProgressOut(
                id=record.id if record else None,
                stage_id=stage.id,
                title=stage.title,
                position=stage.position,
                status=record.status if record else "not_started",
                started_at=record.started_at if record else None,
                completed_at=record.completed_at if record else None,
            )
        )

    return ProjectProgressOut(
        project_id=project.id,
        project_title=project.title,
        total_stages=total_count,
        completed_stages=completed_count,
        progress_percent=percent,
        stages=stage_results,
    )
