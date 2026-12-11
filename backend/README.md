# BuildLab Backend — integrated MVP

FastAPI + PostgreSQL API for the BuildLab challenge platform.

## Requirements
- Python 3.11+
- Docker Engine / Docker Compose (for PostgreSQL)

## Setup (CachyOS / Linux)

```fish
cp .env.example .env
python -m venv .venv
.venv/bin/pip install -r requirements.txt
docker compose up -d postgres
.venv/bin/alembic upgrade head
.venv/bin/uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The existing database should be preserved. Do not remove the `buildlab_pgdata` Docker volume and do not rerun seed on an existing database.

Open:
- API docs: http://127.0.0.1:8000/docs
- Health: http://127.0.0.1:8000/health

## Main API areas

### Public catalog
- `GET /api/v1/categories`
- `GET /api/v1/projects?q=...&category=...&difficulty=...`
- `GET /api/v1/projects/{slug}`
- `GET /api/v1/challenges/{slug}`

### Authentication
- `POST /api/v1/auth/register` — creates student accounts only
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me` — returns the authenticated user's identity and role

### Student
- `POST /api/v1/progress/stages/{stage_id}/start`
- `GET /api/v1/progress/projects/{project_id}`
- `POST /api/v1/submissions/stages/{stage_id}`
- `GET /api/v1/submissions/mine?stage_id=...`

### Admin
- `GET /api/v1/admin/projects`
- `POST /api/v1/admin/projects`
- `PATCH /api/v1/admin/projects/{project_id}`
- `DELETE /api/v1/admin/projects/{project_id}`
- `GET /api/v1/admin/challenges`
- `POST /api/v1/admin/challenges`
- `POST /api/v1/admin/stages`
- `POST /api/v1/admin/resources`
- `GET /api/v1/admin/submissions`
- `PATCH /api/v1/admin/submissions/{submission_id}/evaluate`

All admin endpoints require a JWT belonging to an active user whose role is `admin`.

## Important product behavior
- Students write and compile their code locally, then submit source code to BuildLab.
- Submitted code is stored; it is not executed by the server and no automated tests are run.
- Admins manually accept or reject submissions and can provide feedback.
- Accepting a submission marks the corresponding stage as completed for that student.
- Student progress and submissions are scoped to the authenticated student.

## Development notes
- PostgreSQL data is managed through Alembic migrations.
- `app/seed.py` is intended only for initial empty-database setup. Do not use it to reset an existing database.
- The frontend calls the API through its same-origin Next.js proxy; browser CORS is not needed for that local flow.


The current admin content editor supports creating projects, challenges, stages, and resources, and listing the existing published catalog content. Editing/deleting challenge, stage, and resource records is not yet part of the UI. The current project-to-challenge catalog contract exposes one challenge per project.
