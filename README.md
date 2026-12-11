# BuildLab

**BuildLab — Rebuild Technologies from Scratch**

BuildLab is a hands-on learning platform designed for university students in technical and engineering fields. It helps students understand how real technologies work by rebuilding them through structured, progressive coding challenges.

## 1. Problem Statement

Traditional programming learning often relies on tutorials, videos, and ready-made examples. While these resources help students understand concepts, they do not always provide enough practical experience in building complete systems from scratch.

Understanding how a technology works is different from implementing it independently.

BuildLab addresses this gap by organizing practical engineering challenges into manageable stages, allowing students to develop their implementation skills through hands-on work.

## 2. Proposed Solution

BuildLab provides a structured catalog of technology-building projects. Each project contains challenges divided into stages, with instructions and learning resources.

Students implement solutions locally and submit their source code through the platform. Administrators review submissions, provide feedback, and accept or reject the work.

The platform tracks student progress across projects and stages.

## 3. Objectives

- Encourage learning through implementation rather than passive consumption.
- Break complex engineering projects into progressive stages.
- Provide a structured environment for practical programming challenges.
- Allow administrators to manage learning content and review submissions.
- Track student progress throughout each project.

## 4. Core Features

### Student Features

- Register and sign in.
- Browse the project catalog.
- Explore project challenges and stages.
- Read stage instructions and learning resources.
- Submit source code for completed stages.
- View submission status and administrator feedback.
- Track progress across projects.

### Administrator Features

- Access the administrator workspace.
- Manage project and challenge content.
- Review student submissions.
- Accept or reject submissions.
- Provide feedback to students.

### Current Project Catalog

The initial catalog includes:

| Category | Project | Challenge |
|---|---|---|
| Networking | TCP Server | Build a TCP server |
| Operating Systems | Build a Shell | Build a command-line shell |
| Programming Languages | Build an Interpreter | Build an interpreter |

The projects are divided into progressive implementation stages.

## 5. Application Workflow

1. A student creates an account and signs in.
2. The student browses the project catalog.
3. The student selects a project and opens a challenge.
4. The student follows the stage instructions and implements the solution locally.
5. The student submits the source code through BuildLab.
6. An administrator reviews the submission and provides feedback.
7. Once accepted, the stage is marked as completed and student progress is updated.

## 6. User Roles

| Role | Responsibilities |
|---|---|
| Student | Browse projects, implement stages, submit solutions, and track progress. |
| Administrator | Manage content, review submissions, and provide feedback. |

## 7. System Architecture

BuildLab uses a separated frontend and backend architecture.

- **Frontend:** Provides the user interface and communicates with the backend through REST API endpoints.
- **Backend:** Handles authentication, catalog data, submissions, administrator operations, and progress tracking.
- **Database:** Stores users, projects, challenges, stages, resources, submissions, and progress records.
- **Local execution:** Students write and run their code on their own machines. The current platform receives source-code submissions for administrator review.

### Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 15, React, TypeScript |
| Backend | Python, FastAPI |
| Database | PostgreSQL 16 |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Authentication | JWT |
| Password Hashing | Argon2 |
| Infrastructure | Docker Compose |

## 8. Project Structure

```text
BuildLab-v0.1/
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   └── schemas/
│   ├── .env.example
│   ├── alembic.ini
│   └── requirements.txt
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── package.json
│   └── package-lock.json
│
├── infra/
│   └── docker-compose.yml
│
├── docs/
├── .gitignore
└── README.md
```

## 9. Prerequisites

Install the following before running BuildLab:

- Python with pip and virtual environment support.
- Node.js and npm.
- Docker Engine.
- Docker Compose.

## 10. Installation and Setup

### Step 1 — Get the Project

Clone the repository or extract the submitted project archive.

Open a terminal in the project root:

```bash
cd BuildLab-v0.1
```

### Step 2 — Configure the Database

Create the infrastructure environment file:

```bash
cp infra/.env.example infra/.env
```

Edit infra/.env and replace the placeholder with a strong password.

Start PostgreSQL:

```bash
docker compose --env-file infra/.env -f infra/docker-compose.yml up -d
```

Check the container:

```bash
docker compose --env-file infra/.env -f infra/docker-compose.yml ps
```

The database is exposed locally on port `5433`.

### Step 3 — Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate it:

**Linux/macOS:**

```bash
source .venv/bin/activate
```

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create the backend environment file:

```bash
cp .env.example .env
```

Edit `backend/.env` and configure the following values:

```env
APP_NAME=BuildLab API
DATABASE_URL=postgresql+psycopg://buildlab:YOUR_DATABASE_PASSWORD@127.0.0.1:5433/buildlab
JWT_SECRET_KEY=YOUR_LONG_RANDOM_SECRET
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
CORS_ORIGINS=["http://127.0.0.1:3001","http://localhost:3001"]
```

Use the same database password configured in `infra/.env`. Replace the JWT secret with a securely generated random value.

Do not commit either `.env` file.

### Step 4 — Initialize the Database

From the `backend` directory, with the virtual environment active:

```bash
python -m app.seed
```

Initialize the Alembic migration baseline:

```bash
alembic stamp head
```

**Important:** The initial database setup uses `app.seed` followed by `alembic stamp head`. Do not run `alembic upgrade head` as the initial bootstrap procedure on a newly created database.

For subsequent database migrations, use:

```bash
alembic upgrade head
```

### Step 5 — Create an Administrator

Run:

```bash
python -m app.create_admin
```

Follow the prompts to enter the administrator's name, email, and password.

Keep the administrator credentials secure.

### Step 6 — Run the Backend

From the `backend` directory:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend endpoints:

- API: `http://127.0.0.1:8000`
- API documentation: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health`

### Step 7 — Run the Frontend

Open another terminal:

```bash
cd BuildLab-v0.1/frontend
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev -- --hostname 127.0.0.1 --port 3001
```

Open the application:

`http://127.0.0.1:3001`

## 11. Verification

The following checks have been performed during development:

- Frontend production build using `npm run build`.
- Frontend dependency audit using `npm audit`.
- Backend Python compilation using `python -m compileall app`.
- Student registration and authentication.
- Administrator authentication.
- Stage submission and administrator evaluation.
- Student progress retrieval.

## 12. Current Limitations

BuildLab v0.1 is an initial working implementation.

The following capabilities are not currently implemented:

- Automatic execution of submitted source code.
- Automated test-case evaluation of submissions.
- AI-based code evaluation or personalized feedback.
- Advanced analytics and reporting.

Student solutions are currently reviewed manually by administrators.

## 13. Future Improvements

Potential future development includes:

- Automated code execution in a secure sandbox.
- Automated stage testing and evaluation.
- More programming languages and project categories.
- Expanded administrator content-management tools.
- More detailed student progress analytics.
- Additional engineering projects and learning resources.

## 14. Project Goal

**BuildLab turns learning into building.**

The goal is to help students move beyond understanding technologies conceptually and gain practical experience by rebuilding them from the ground up.
