from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.deps import require_admin
from app.db.session import get_db
from app.models.catalog import Category, Challenge, Project, Resource, Stage
from app.models.progress import StageProgress
from app.models.submission import Submission
from app.models.user import User
from app.schemas.catalog import (
    ChallengeCreate,
    ChallengeOut,
    ProjectCreate,
    ProjectOut,
    ProjectUpdate,
    ResourceCreate,
    ResourceOut,
    StageCreate,
    StageOut,
)
from app.schemas.submission import (
    AdminSubmissionOut,
    SubmissionEvaluation,
    SubmissionOut,
)

router = APIRouter(dependencies=[Depends(require_admin)])


@router.post("/projects", response_model=ProjectOut, status_code=201)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db)):
    if not db.get(Category, payload.category_id):
        raise HTTPException(status_code=400, detail="Unknown category_id")
    if db.scalar(select(Project).where(Project.slug == payload.slug)):
        raise HTTPException(status_code=409, detail="Project slug already exists")

    project = Project(**payload.model_dump())
    db.add(project)
    db.commit()
    db.refresh(project)

    return ProjectOut(
        id=project.id,
        title=project.title,
        slug=project.slug,
        summary=project.summary,
        description=project.description,
        difficulty=project.difficulty,
        language=project.language,
        category=project.category,
        stage_count=0,
        challenge_slug=None,
    )


@router.patch("/projects/{project_id}", response_model=ProjectOut)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    db: Session = Depends(get_db),
):
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(project, key, value)

    db.commit()
    db.refresh(project)

    return ProjectOut(
        id=project.id,
        title=project.title,
        slug=project.slug,
        summary=project.summary,
        description=project.description,
        difficulty=project.difficulty,
        language=project.language,
        category=project.category,
        stage_count=sum(len(c.stages) for c in project.challenges),
        challenge_slug=project.challenges[0].slug if project.challenges else None,
    )


@router.delete("/projects/{project_id}", status_code=204)
def delete_project(project_id: int, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    db.delete(project)
    db.commit()


@router.get("/projects", response_model=list[ProjectOut])
def list_admin_projects(db: Session = Depends(get_db)):
    projects = db.scalars(
        select(Project)
        .options(
            selectinload(Project.category),
            selectinload(Project.challenges),
        )
        .where(Project.is_published.is_(True))
        .order_by(Project.title)
    ).unique().all()
    return [
        ProjectOut(
            id=project.id,
            title=project.title,
            slug=project.slug,
            summary=project.summary,
            description=project.description,
            difficulty=project.difficulty,
            language=project.language,
            category=project.category,
            stage_count=sum(len(challenge.stages) for challenge in project.challenges),
            challenge_slug=project.challenges[0].slug if project.challenges else None,
        )
        for project in projects
    ]


@router.get("/challenges", response_model=list[ChallengeOut])
def list_admin_challenges(db: Session = Depends(get_db)):
    return db.scalars(
        select(Challenge)
        .join(Challenge.project)
        .options(
            selectinload(Challenge.stages).selectinload(Stage.resources),
        )
        .where(Project.is_published.is_(True))
        .order_by(Challenge.title)
    ).unique().all()


@router.post("/challenges", response_model=ChallengeOut, status_code=201)
def create_challenge(payload: ChallengeCreate, db: Session = Depends(get_db)):
    project = db.get(Project, payload.project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    if not project.is_published:
        raise HTTPException(status_code=409, detail="Publish the project before adding a challenge")
    if db.scalar(select(Challenge).where(Challenge.slug == payload.slug)):
        raise HTTPException(status_code=409, detail="Challenge slug already exists")
    if db.scalar(select(Challenge).where(Challenge.project_id == payload.project_id)):
        raise HTTPException(
            status_code=409,
            detail="This project already has a challenge. Create a separate project for another challenge.",
        )

    challenge = Challenge(**payload.model_dump())
    db.add(challenge)
    db.commit()
    db.refresh(challenge)
    return challenge


@router.post("/stages", response_model=StageOut, status_code=201)
def create_stage(payload: StageCreate, db: Session = Depends(get_db)):
    challenge = db.get(Challenge, payload.challenge_id)
    if challenge is None:
        raise HTTPException(status_code=404, detail="Challenge not found")
    duplicate = db.scalar(
        select(Stage).where(
            Stage.challenge_id == payload.challenge_id,
            (Stage.position == payload.position) | (Stage.slug == payload.slug),
        )
    )
    if duplicate:
        raise HTTPException(
            status_code=409,
            detail="A stage with this position or slug already exists in the challenge",
        )

    stage = Stage(**payload.model_dump())
    db.add(stage)
    db.commit()
    db.refresh(stage)
    return stage


@router.post("/resources", response_model=ResourceOut, status_code=201)
def create_resource(payload: ResourceCreate, db: Session = Depends(get_db)):
    if db.get(Stage, payload.stage_id) is None:
        raise HTTPException(status_code=404, detail="Stage not found")

    resource = Resource(**payload.model_dump())
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource


@router.get("/submissions", response_model=list[AdminSubmissionOut])
def list_submissions(db: Session = Depends(get_db)):
    query = (
        select(Submission, User, Stage, Challenge, Project)
        .join(User, Submission.user_id == User.id)
        .join(Stage, Submission.stage_id == Stage.id)
        .join(Challenge, Stage.challenge_id == Challenge.id)
        .join(Project, Challenge.project_id == Project.id)
        .order_by(Submission.submitted_at.desc(), Submission.id.desc())
    )

    rows = db.execute(query).all()

    return [
        AdminSubmissionOut(
            id=submission.id,
            stage_id=stage.id,
            source_code=submission.source_code,
            language=submission.language,
            status=submission.status,
            feedback=submission.feedback,
            submitted_at=submission.submitted_at,
            student_name=user.full_name,
            student_email=user.email,
            project_title=project.title,
            challenge_title=challenge.title,
            stage_title=stage.title,
            stage_position=stage.position,
        )
        for submission, user, stage, challenge, project in rows
    ]


@router.patch(
    "/submissions/{submission_id}/evaluate",
    response_model=SubmissionOut,
)
def evaluate_submission(
    submission_id: int,
    payload: SubmissionEvaluation,
    db: Session = Depends(get_db),
):
    submission = db.get(Submission, submission_id)

    if submission is None:
        raise HTTPException(status_code=404, detail="Submission not found")

    if submission.status != "pending":
        raise HTTPException(
            status_code=409,
            detail="Submission has already been evaluated",
        )

    submission.status = payload.status
    submission.feedback = payload.feedback

    if payload.status == "accepted":
        progress = db.scalar(
            select(StageProgress).where(
                StageProgress.user_id == submission.user_id,
                StageProgress.stage_id == submission.stage_id,
            )
        )

        if progress is None:
            progress = StageProgress(
                user_id=submission.user_id,
                stage_id=submission.stage_id,
                status="completed",
                completed_at=datetime.now(timezone.utc),
            )
            db.add(progress)
        else:
            progress.status = "completed"
            progress.completed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(submission)

    return submission
