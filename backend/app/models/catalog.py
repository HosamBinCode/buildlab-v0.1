from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    slug: Mapped[str] = mapped_column(String(90), unique=True, index=True)
    projects: Mapped[list["Project"]] = relationship(back_populates="category")


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(160), index=True)
    slug: Mapped[str] = mapped_column(String(180), unique=True, index=True)
    summary: Mapped[str] = mapped_column(String(280))
    description: Mapped[str] = mapped_column(Text, default="")
    difficulty: Mapped[str] = mapped_column(String(30), default="beginner")
    language: Mapped[str] = mapped_column(String(40), default="C++")
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("categories.id", ondelete="RESTRICT"))

    category: Mapped["Category"] = relationship(back_populates="projects")
    challenges: Mapped[list["Challenge"]] = relationship(
        back_populates="project", cascade="all, delete-orphan"
    )


class Challenge(Base):
    __tablename__ = "challenges"

    id: Mapped[int] = mapped_column(primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(160))
    slug: Mapped[str] = mapped_column(String(180), unique=True, index=True)
    description: Mapped[str] = mapped_column(Text, default="")
    language: Mapped[str] = mapped_column(String(40), default="C++")

    project: Mapped["Project"] = relationship(back_populates="challenges")
    stages: Mapped[list["Stage"]] = relationship(
        back_populates="challenge",
        cascade="all, delete-orphan",
        order_by="Stage.position",
    )


class Stage(Base):
    __tablename__ = "stages"
    __table_args__ = (
        UniqueConstraint("challenge_id", "position", name="uq_stages_challenge_position"),
        UniqueConstraint("challenge_id", "slug", name="uq_stages_challenge_slug"),
        CheckConstraint("position > 0", name="ck_stages_position_positive"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    challenge_id: Mapped[int] = mapped_column(ForeignKey("challenges.id", ondelete="CASCADE"))
    position: Mapped[int] = mapped_column(Integer)
    title: Mapped[str] = mapped_column(String(160))
    slug: Mapped[str] = mapped_column(String(180))
    instructions: Mapped[str] = mapped_column(Text, default="")
    difficulty: Mapped[str] = mapped_column(String(30), default="easy")
    is_published: Mapped[bool] = mapped_column(Boolean, default=True)

    challenge: Mapped["Challenge"] = relationship(back_populates="stages")
    resources: Mapped[list["Resource"]] = relationship(
        back_populates="stage", cascade="all, delete-orphan"
    )

    student_progress = relationship(
        "StageProgress",
        back_populates="stage",
        cascade="all, delete-orphan",
    )

    submissions = relationship(
        "Submission",
        back_populates="stage",
        cascade="all, delete-orphan",
    )


class Resource(Base):
    __tablename__ = "resources"

    id: Mapped[int] = mapped_column(primary_key=True)
    stage_id: Mapped[int] = mapped_column(ForeignKey("stages.id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(160))
    url: Mapped[str] = mapped_column(String(1000))
    resource_type: Mapped[str] = mapped_column(String(40), default="documentation")

    stage: Mapped["Stage"] = relationship(back_populates="resources")
