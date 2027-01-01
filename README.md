# ZenSpace — Task, Calendar & Notes Workspace

**ZenSpace** is a full-stack productivity workspace built with **Next.js 14 (App Router)**, **Tailwind CSS**, and **Neon Serverless PostgreSQL**, alongside a modular **Express.js** REST service in `backend/`. It unifies daily task tracking, calendar scheduling, and Markdown notes under authenticated user accounts.

- **Live Deployment:** https://zenspace-pro-delta.vercel.app
- **Demo Workspace (1-Click on Login):** `demo@zenspace.app` / `password123`

---

## Screenshots

| Today Dashboard (`/`) | Task Manager (`/tasks`) |
| :---: | :---: |
| ![Today Dashboard](docs/screenshots/dashboard.png) | ![Task Manager](docs/screenshots/tasks.png) |

| Calendar Sync (`/calendar`) | Markdown Notes (`/notes`) |
| :---: | :---: |
| ![Calendar Sync](docs/screenshots/calendar.png) | ![Markdown Notes](docs/screenshots/notes.png) |

| Focus Studio (`/focus`) | Authentication (`/login`) |
| :---: | :---: |
| ![Focus Studio](docs/screenshots/focus.png) | ![Authentication](docs/screenshots/login.png) |

---

## Implemented Features (Weeks 1–5)

- **Authentication & User Workspaces (`/login`, `/register`):**
  - Email/password registration and login with `bcryptjs` password hashing and `jsonwebtoken` (JWT) session verification.
  - One-click **Open Demo Workspace** button for quick evaluation.
  - Persistent Light / Dark theme toggle via `ThemeContext`.
- **Today Dashboard (`/`) & Tasks (`/tasks`):**
  - Summary counters (Pending Tasks, Completed, Today's Events, Saved Notes) and task completion progress bar.
  - Inline quick task bar + modal editor (`TaskModal`, `QuickAddModal`) with priority (`High`, `Medium`, `Low`), category, due date, search, and completion toggle.
- **Calendar Sync (`/calendar`):**
  - Monthly and Weekly calendar views that merge scheduled events (`zenspace_events`) and task deadlines (`zenspace_tasks`) via `/api/sync/calendar`.
  - Category filtering (`Deadlines`, `Focus Blocks`, `Study`, `Meetings`, `Milestones`, `Personal`).
- **Markdown Notes (`/notes`):**
  - Create, edit, pin, search, and filter notes by `#tag` with live Markdown rendering (`MarkdownMessage`).
- **Pomodoro Timer & Session Tracking (`/focus` & `/`):**
  - Configurable `Focus` (`5m`, `15m`, `25m`, `45m`), `Short Break`, and `Long Break` countdown gauge linked to pending tasks (`FocusTimerCard`).
  - Daily focus goal tracker, target presets, and persistent session history stored in `zenspace_focus_sessions`.
- **Progress Rings, Weekly Charts & Reminders (`/` & `/focus`):**
  - Concentric `ActivityRings` tracking daily `Tasks`, `Focus`, and `Notes` targets with editable goals.
  - `WeeklyFocusChart` displaying 7-day focus minutes (`Mon`–`Sun`) and task category breakdown.
  - `RemindersCard` & global `AlarmMonitor` for scheduled study alarms, audio chimes, and due-date reminders (`zenspace_alarms`).

---

## Tech Stack & Project Structure

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, Tailwind CSS, Lucide Icons |
| **API Layer** | Next.js Route Handlers (`frontend/src/app/api/[...path]/route.js`) & Express (`backend/`) |
| **Database** | Neon Serverless PostgreSQL (`@neondatabase/serverless`) |
| **Authentication** | `bcryptjs` + `jsonwebtoken` (JWT Bearer Auth) |
| **Deployment** | Vercel (Root Directory: `frontend`) |

```text
zenspace-pro/
├── frontend/
│   ├── src/app/                 # Pages (/, /login, /register, /tasks, /calendar, /focus, /notes) & API routes
│   ├── src/components/          # Navbar, ActivityRings, WeeklyFocusChart, FocusTimerCard, RemindersCard, modals
│   ├── src/context/             # AuthContext & ThemeContext
│   ├── src/lib/                 # db.js (Neon SQL schema & queries), api.js, serverStore.js
│   └── .env.example             # Required environment variables template
├── backend/                     # Express.js REST reference server
├── docs/screenshots/            # UI screenshots
├── DESIGN.md                    # Color tokens, typography, and SQL schema notes
└── WEEKLY_PROGRESS.md           # Week 1–5 development milestones
```

---

## Database Schema (PostgreSQL)

Initialized automatically in [`frontend/src/lib/db.js`](frontend/src/lib/db.js):

- **`zenspace_users`**: `id` (PK), `name`, `email` (unique), `password_hash`, `role`, `workspace`, `focus_stats` (`JSONB`), `created_at`
- **`zenspace_tasks`**: `id` (PK), `user_id` (FK -> `zenspace_users`), `title`, `description`, `priority`, `due_date`, `status`, `course_code`, `created_at`, `completed_at`
- **`zenspace_events`**: `id` (PK), `user_id` (FK -> `zenspace_users`), `title`, `description`, `date`, `start_time`, `end_time`, `category`, `location`, `created_at`
- **`zenspace_notes`**: `id` (PK), `user_id` (FK -> `zenspace_users`), `title`, `content`, `tags` (`JSONB`), `is_pinned`, `color`, `created_at`, `updated_at`
- **`zenspace_focus_sessions`**: `id` (PK), `user_id` (FK -> `zenspace_users`), `task_id`, `task_title`, `mode`, `duration_minutes`, `completed_at`
- **`zenspace_alarms`**: `id` (PK), `user_id` (FK -> `zenspace_users`), `title`, `alarm_time`, `repeat_daily`, `enabled`, `created_at`

---

## API Overview

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service and Neon PostgreSQL connection status |
| `POST` | `/api/auth/register` / `/api/auth/login` | Account registration and JWT sign-in |
| `GET` | `/api/auth/me` | Authenticated user profile |
| `GET` | `/api/sync/overview` | Aggregated dashboard counters, today's tasks, events, and pinned notes |
| `GET` | `/api/sync/calendar` | Combined monthly events and task deadlines |
| `GET / POST / PUT / DELETE` | `/api/tasks`, `/api/events`, `/api/notes` | User-scoped CRUD endpoints |
| `GET / POST / DELETE` | `/api/focus-sessions` | Pomodoro & focus sprint logging and session history |
| `GET / PUT` | `/api/focus-stats` | Daily focus target and accumulated focus minutes |
| `GET / POST / PUT / DELETE` | `/api/alarms` | Scheduled reminder alarms and due-date notifications |

---

## Local Setup

1. Clone the repository and enter `frontend/`:
   ```bash
   git clone https://github.com/Ifaj-codes/zenspace-pro.git
   cd zenspace-pro/frontend
   npm install
   ```
2. Configure environment variables by copying `frontend/.env.example` to `frontend/.env.local`:
   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
   JWT_SECRET=your_random_secret_key
   ```
   *(If `DATABASE_URL` is omitted locally, `db.js` automatically falls back to in-memory storage for quick UI testing.)*
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 in your browser.
