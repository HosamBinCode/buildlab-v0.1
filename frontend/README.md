# BuildLab — Integrated challenge platform

Next.js App Router frontend for BuildLab. It communicates with the FastAPI backend through a same-origin API proxy.

## Requirements
- Node.js 20.9+
- npm
- BuildLab backend running at `http://127.0.0.1:8000`

## Run locally
```fish
npm install
npm run dev -- --hostname 127.0.0.1 --port 3001
```

Open `http://127.0.0.1:3001`.

## Backend URL
The proxy defaults to `http://127.0.0.1:8000`. To change it, create `.env.local` with:

```env
BUILDLAB_API_URL=http://127.0.0.1:8000
```

Restart Next.js after changing this value.

## Integrated workflows
- Public catalog, category filtering, search, and challenge details
- Student registration and login
- Role-aware student and admin navigation, with `/auth/me` session verification
- Student dashboard and project progress
- Stage instructions, learning resources, and browser-local code drafts
- Student source-code submissions and submission history
- Admin submission review, feedback, acceptance, and rejection
- Accepted submissions update the student's stage progress

## Current limitations
- Student code is written and compiled locally; BuildLab does not execute submitted code or run automated tests.
- Submission evaluation is manual by an admin.
- Admin can create projects, challenges, stages, and resources. Editing and deleting challenges, stages, and resources are not yet included.
- Access tokens are currently stored in browser localStorage; this is suitable only for the current development MVP, not a hardened production deployment.
