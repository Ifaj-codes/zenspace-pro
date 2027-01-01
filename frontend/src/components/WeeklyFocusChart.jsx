'use client';

import React from 'react';
import { BarChart3 } from 'lucide-react';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CATEGORY_COLORS = {
  Work: 'bg-duo-blue',
  Study: 'bg-duo-green',
  Project: 'bg-duo-amber',
  Health: 'bg-duo-teal',
  Personal: 'bg-duo-coral',
  General: 'bg-slate-400',
};

export default function WeeklyFocusChart({ weeklyMinutes = [], tasks = [] }) {
  const days =
    Array.isArray(weeklyMinutes) && weeklyMinutes.length === 7
      ? weeklyMinutes.map((v) => Number(v) || 0)
      : [30, 45, 25, 60, 50, 40, 25];

  const todayIdx = (new Date().getDay() + 6) % 7;
  const maxMin = Math.max(60, ...days);
  const totalWeek = days.reduce((acc, n) => acc + n, 0);
  const avgDaily = Math.round(totalWeek / 7);

  // Build category counts from active + completed tasks
  const counts = {};
  for (const t of tasks) {
    const cat = t.courseCode || 'General';
    counts[cat] = (counts[cat] || 0) + 1;
  }
  const categoryList = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const totalCount = Math.max(1, tasks.length);

  return (
    <div className="card-duo p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-display font-bold uppercase tracking-wider text-ink-muted-light dark:text-ink-muted-dark flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-duo-green" />
            <span>Weekly Activity</span>
          </p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="font-display font-black text-xl text-ink-primary-light dark:text-ink-primary-dark tabular-nums">
              {totalWeek}m
            </span>
            <span className="text-xs text-ink-muted-light dark:text-ink-muted-dark">
              total this week
            </span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[11px] font-display font-bold uppercase tracking-wider text-ink-muted-light dark:text-ink-muted-dark block">
            7-Day Avg
          </span>
          <span className="font-mono font-bold text-xs text-duo-greenDark dark:text-duo-green">
            {avgDaily}m / day
          </span>
        </div>
      </div>

      {/* 7-day bar chart */}
      <div className="grid grid-cols-7 gap-2 items-end h-24 pt-2">
        {days.map((mins, idx) => {
          const heightPct = Math.max(10, Math.round((mins / maxMin) * 100));
          const isToday = idx === todayIdx;
          return (
            <div key={WEEKDAYS[idx]} className="flex flex-col items-center gap-1.5 h-full justify-end group">
              <span className="text-[10px] font-mono text-ink-muted-light dark:text-ink-muted-dark opacity-80 group-hover:opacity-100 tabular-nums">
                {mins}m
              </span>
              <div className="w-full max-w-[28px] flex-1 flex items-end bg-surface-muted-light dark:bg-surface-muted-dark rounded-md overflow-hidden p-0.5">
                <div
                  className={`w-full rounded transition-all duration-500 ${
                    isToday
                      ? 'bg-duo-green'
                      : 'bg-duo-blue/70 dark:bg-duo-blue/60 group-hover:bg-duo-blue'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span
                className={`text-[11px] font-display font-bold ${
                  isToday
                    ? 'text-duo-greenDark dark:text-duo-green'
                    : 'text-ink-muted-light dark:text-ink-muted-dark'
                }`}
              >
                {WEEKDAYS[idx]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Category breakdown */}
      <div className="pt-2 border-t border-border-subtle-light dark:border-border-subtle-dark space-y-2">
        <div className="flex items-center justify-between text-[11px] font-display font-bold text-ink-secondary-light dark:text-ink-secondary-dark">
          <span>Task Breakdown</span>
          <span className="font-mono text-ink-muted-light dark:text-ink-muted-dark">
            {tasks.length} items
          </span>
        </div>

        {tasks.length === 0 ? (
          <p className="text-[11px] text-ink-muted-light dark:text-ink-muted-dark">
            Add tasks to see category distribution.
          </p>
        ) : (
          <>
            <div className="w-full h-2 rounded-full overflow-hidden flex bg-surface-muted-light dark:bg-surface-muted-dark">
              {categoryList.map(([cat, count]) => (
                <div
                  key={cat}
                  title={`${cat}: ${count}`}
                  className={`${CATEGORY_COLORS[cat] || 'bg-duo-green'} h-full transition-all`}
                  style={{ width: `${Math.round((count / totalCount) * 100)}%` }}
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-muted-light dark:text-ink-muted-dark">
              {categoryList.map(([cat, count]) => (
                <span key={cat} className="inline-flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${CATEGORY_COLORS[cat] || 'bg-duo-green'}`} />
                  <span>{cat}</span>
                  <span className="font-mono">{count}</span>
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
