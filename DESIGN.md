# ZenSpace — UI & Architecture Notes

## Color Palette
- **Light Background:** `#f8faf7` / **Surface:** `#ffffff`
- **Dark Background:** `#0f1712` / **Surface:** `#18231d`
- **Primary Accent:** `#58cc02` (Hover: `#46a302`)
- **Secondary Accents:** Blue `#1cb0f6`, Amber `#ff9600`, Coral `#ff4b4b`, Teal `#2bb673`

## Fonts
- **Display:** Nunito / Plus Jakarta Sans
- **Body:** Plus Jakarta Sans
- **Code & Dates:** JetBrains Mono

## Database Schema (Neon PostgreSQL)
- `zenspace_users` — stores user profile (`name`, `email`, `password_hash`, `role`, `workspace`, `focus_stats` JSONB)
- `zenspace_tasks` — priority tasks linked to `user_id` (`pending` / `completed`)
- `zenspace_events` — scheduled calendar blocks synced with task deadlines
- `zenspace_notes` — Markdown study/work notes with `tags` (JSONB) and `is_pinned`
- `zenspace_focus_sessions` — completed Pomodoro & break sessions (`task_id`, `task_title`, `mode`, `duration_minutes`, `completed_at`)
- `zenspace_alarms` — scheduled daily reminders (`title`, `alarm_time`, `repeat_daily`, `enabled`)
