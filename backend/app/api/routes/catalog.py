from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db
from app.models.catalog import Category, Challenge, Project, Stage
from app.schemas.catalog import CategoryOut, ChallengeOut, ProjectOut

router = APIRouter()


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.scalars(select(Category).order_by(Category.name)).all()


@router.get("/projects", response_model=list[ProjectOut])
def list_projects(
    q: str | None = Query(default=None, description="Search by title or summary"),
    category: str | None = None,
    difficulty: str | None = None,
    db: Session = Depends(get_db),
):
    published_stages = Stage.is_published.is_(True)
    stmt = (
        select(Project)
        .options(
            selectinload(Project.category),
            selectinload(Project.challenges).selectinload(Challenge.stages.and_(published_stages)),
        )
        .where(Project.is_published.is_(True))
    )
    if q:
        term = f"%{q.strip()}%"
        stmt = stmt.where(or_(Project.title.ilike(term), Project.summary.ilike(term)))
    if category:
        stmt = stmt.join(Project.category).where(Category.slug == category)
    if difficulty:
        stmt = stmt.where(Project.difficulty == difficulty)

    projects = db.scalars(stmt.order_by(Project.title)).unique().all()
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


@router.get("/projects/{slug}", response_model=ProjectOut)
def get_project(slug: str, db: Session = Depends(get_db)):
    published_stages = Stage.is_published.is_(True)
    project = db.scalar(
        select(Project)
        .options(
            selectinload(Project.category),
            selectinload(Project.challenges).selectinload(Challenge.stages.and_(published_stages)),
        )
        .where(Project.slug == slug, Project.is_published.is_(True))
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return ProjectOut(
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


@router.get("/challenges/{slug}", response_model=ChallengeOut)
def get_challenge(slug: str, db: Session = Depends(get_db)):
    published_stages = Stage.is_published.is_(True)
    challenge = db.scalar(
        select(Challenge)
        .join(Challenge.project)
        .options(
            selectinload(Challenge.stages.and_(published_stages)).selectinload(Stage.resources)
        )
        .where(Challenge.slug == slug, Project.is_published.is_(True))
    )
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found")
    return challenge
