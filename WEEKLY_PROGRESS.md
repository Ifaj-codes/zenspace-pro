# ZenSpace — Progress Log (Weeks 1–5)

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

### Week 4 — Pomodoro Study Timer & Session Tracking
- Built reusable Pomodoro countdown gauge (`FocusTimerCard`) with `Focus` (`5m`, `15m`, `25m`, `45m`), `Short Break`, and `Long Break` modes plus task linking.
- Added dedicated `/focus` Focus Studio page with daily focus goal progress, target presets, and session history.
- Added `zenspace_focus_sessions` PostgreSQL table and `/api/focus-sessions` endpoints (`GET`, `POST`, `DELETE`) updating daily & weekly focus minutes.

### Week 5 — Progress Rings, Weekly Charts & Reminders
- Built 3-ring `ActivityRings` dashboard card (`Tasks`, `Focus`, `Notes`) with editable daily goal targets.
- Added `WeeklyFocusChart` showing 7-day focus minutes (`Mon`–`Sun`), 7-day average, and task category breakdown.
- Added `zenspace_alarms` PostgreSQL table, `/api/alarms` CRUD routes, `RemindersCard` UI inside `/focus`, due-date alerts, and global `AlarmMonitor` notifications.

## Planned Next
- **Week 6:** AI Study Assistant, final UI polish & testing.
