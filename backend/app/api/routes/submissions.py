from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import require_student
from app.db.session import get_db
from app.models.catalog import Project, Challenge, Stage
from app.models.submission import Submission
from app.models.user import User
from app.schemas.submission import SubmissionCreate, SubmissionOut


router = APIRouter(
    prefix="/submissions",
    tags=["Student Submissions"],
    dependencies=[Depends(require_student)],
)


@router.post("/stages/{stage_id}", response_model=SubmissionOut, status_code=201)
def create_submission(
    stage_id: int,
    payload: SubmissionCreate,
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

    submission = Submission(
        user_id=current_user.id,
        stage_id=stage.id,
        source_code=payload.source_code,
        language=payload.language,
        status="pending",
    )

    db.add(submission)
    db.commit()
    db.refresh(submission)

    return submission


@router.get("/mine", response_model=list[SubmissionOut])
def get_my_submissions(
    stage_id: int | None = Query(default=None, gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_student),
):
    query = select(Submission).where(
        Submission.user_id == current_user.id
    )

    if stage_id is not None:
        query = query.where(Submission.stage_id == stage_id)

    query = query.order_by(Submission.submitted_at.desc(), Submission.id.desc())

    return db.scalars(query).all()
