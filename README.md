# ZenSpace — Task, Calendar & Notes Workspace

**ZenSpace** is a three-tier productivity web application built with **Next.js 14**, **Tailwind CSS**, and **Neon Serverless PostgreSQL** (alongside an Express REST API in `backend/`).

## Implemented Features

- **Authentication & Themes (`/login`, `/register`):** Email/password auth with `bcryptjs` + JWT, 1-click Demo Workspace (`demo@zenspace.app` / `password123`), and persistent Light/Dark mode.
- **Today Dashboard (`/`) & Tasks (`/tasks`):** Overview summary counters, quick task capture, priority filtering (`High`, `Medium`, `Low`), completion toggles, and modal editing.
- **Calendar Sync (`/calendar`):** Monthly & Weekly schedule views synchronized automatically with task deadlines and category filters.
- **Markdown Notes (`/notes`):** Rich Markdown editing, live preview, `#tag` search, and pinned dashboard notes.
- **PostgreSQL Persistence (`src/lib/db.js`):** Auto-initialized SQL schema (`zenspace_users`, `zenspace_tasks`, `zenspace_events`, `zenspace_notes`) with user-scoped queries.

## Local Setup

```bash
cd frontend
npm install
npm run dev
```
