# ZenSpace — Progress Log (Weeks 1–3)

## Completed Milestones

### Week 1 — Setup & Authentication
- Initialized Next.js 14 App Router (`frontend/`) and Express REST structure (`backend/`).
- Configured Tailwind CSS theme tokens, typography, and Light/Dark mode (`ThemeContext`).
- Built JWT login, registration, and Demo Workspace flow (`/login`, `/register`, `AuthContext`).

### Week 2 — Dashboard, Task Manager & Calendar Sync
- Implemented `Today` overview dashboard, `QuickAddModal`, `TaskModal`, and `/tasks` filtering.
- Built Monthly and Weekly calendar views (`/calendar`) synced with scheduled events and task deadlines.

### Week 3 — Markdown Notes & PostgreSQL Integration
- Built Markdown notes editor, live preview, `#tag` filtering, and pinned dashboard notes (`/notes`).
- Connected **Neon Serverless PostgreSQL** (`src/lib/db.js`, `/api/[...path]`) for multi-device data persistence.

## Planned Next
- **Week 4:** Pomodoro study timer & session tracking.
- **Week 5:** Weekly progress charts & due-date reminders.
- **Week 6:** Final UI polish & testing.
