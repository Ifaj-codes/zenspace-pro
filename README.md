# ZenSpace Pro — Task, Calendar & Notes Workspace (Weeks 1–3 MVP)

**ZenSpace Pro** is a clean, three-tier productivity web application built across the first three development weeks using **Next.js 14**, **Tailwind CSS**, and **Neon Serverless PostgreSQL** (with an Express REST API reference tier in `backend/`).

## Current Scope (Weeks 1–3)

- **Authentication & Themes (`/login`, `/register`):** Email/password auth with bcrypt + JWT, 1-click Demo Workspace (`demo@zenspace.app` / `password123`), and persistent Light/Dark mode.
- **Today Dashboard (`/`) & Tasks (`/tasks`):** Overview counters, quick task capture, priority filtering (`High`, `Medium`, `Low`), completion toggles, and modal editing.
- **Calendar Sync (`/calendar`):** Monthly & Weekly schedule views synchronized automatically with task deadlines and category filters.
- **Markdown Notes (`/notes`):** Rich Markdown editing, live preview, `#tag` search, and pinned dashboard notes.
- **PostgreSQL Persistence (`src/lib/db.js`):** Auto-initialized SQL schema (`zenspace_users`, `zenspace_tasks`, `zenspace_events`, `zenspace_notes`) with user-scoped queries.

See [WEEKLY_PROGRESS.md](./WEEKLY_PROGRESS.md) for the Week 1–3 breakdown and Week 4+ roadmap.

## Local Setup

```bash
cd frontend
npm install
npm run dev
```
