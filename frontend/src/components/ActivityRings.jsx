'use client';

import React, { useState } from 'react';
import { saveFocusStats } from '../lib/api';
import { playPopSound } from '../lib/sound';
import { SlidersHorizontal, CheckCircle2, Clock, FileText } from 'lucide-react';

export default function ActivityRings({
  completedTasks = 0,
  totalTasks = 0,
  notesCount = 0,
  focusStats = {},
  onGoalsUpdated,
}) {
  const dailyTaskGoal = Number(focusStats?.dailyTaskGoal) || 4;
  const dailyFocusGoal = Number(focusStats?.dailyFocusGoal) || 60;
  const dailyNotesGoal = Number(focusStats?.dailyNotesGoal) || 2;
  const focusMinutesToday = Number(focusStats?.focusMinutesToday) || 0;

  const [editing, setEditing] = useState(false);
  const [taskGoalInput, setTaskGoalInput] = useState(dailyTaskGoal);
  const [focusGoalInput, setFocusGoalInput] = useState(dailyFocusGoal);
  const [notesGoalInput, setNotesGoalInput] = useState(dailyNotesGoal);

  const taskRatio = Math.min(1, completedTasks / Math.max(1, dailyTaskGoal));
  const focusRatio = Math.min(1, focusMinutesToday / Math.max(1, dailyFocusGoal));
  const notesRatio = Math.min(1, notesCount / Math.max(1, dailyNotesGoal));
  const overallPct = Math.round(((taskRatio + focusRatio + notesRatio) / 3) * 100);

  const rings = [
    {
      label: 'Tasks',
      radius: 52,
      ratio: taskRatio,
      stroke: 'stroke-duo-green',
      track: 'stroke-[#e2ecde] dark:stroke-[#23352a]',
      valueText: `${completedTasks}/${dailyTaskGoal}`,
      icon: CheckCircle2,
      textClass: 'text-duo-greenDark dark:text-duo-green',
    },
    {
      label: 'Focus',
      radius: 40,
      ratio: focusRatio,
      stroke: 'stroke-duo-blue',
      track: 'stroke-[#dceef9] dark:stroke-[#1b3240]',
      valueText: `${focusMinutesToday}/${dailyFocusGoal}m`,
      icon: Clock,
      textClass: 'text-duo-blueDark dark:text-duo-blue',
    },
    {
      label: 'Notes',
      radius: 28,
      ratio: notesRatio,
      stroke: 'stroke-duo-amber',
      track: 'stroke-[#fae9ce] dark:stroke-[#3a2f1b]',
      valueText: `${notesCount}/${dailyNotesGoal}`,
      icon: FileText,
      textClass: 'text-duo-amberDark dark:text-amber-300',
    },
  ];

  const handleSaveGoals = (e) => {
    e.preventDefault();
    playPopSound();
    const next = saveFocusStats({
      dailyTaskGoal: Math.max(1, Math.min(30, Number(taskGoalInput) || 4)),
      dailyFocusGoal: Math.max(10, Math.min(360, Number(focusGoalInput) || 60)),
      dailyNotesGoal: Math.max(1, Math.min(20, Number(notesGoalInput) || 2)),
    });
    if (onGoalsUpdated) onGoalsUpdated(next);
    setEditing(false);
  };

  return (
    <div className="card-duo p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-display font-bold uppercase tracking-wider text-ink-muted-light dark:text-ink-muted-dark">
            Daily Targets
          </p>
          <h2 className="font-display font-extrabold text-base text-ink-primary-light dark:text-ink-primary-dark">
            Progress Rings
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setTaskGoalInput(dailyTaskGoal);
            setFocusGoalInput(dailyFocusGoal);
            setNotesGoalInput(dailyNotesGoal);
            setEditing((prev) => !prev);
          }}
          title="Adjust daily goals"
          className="p-2 rounded-xl border border-border-subtle-light dark:border-border-subtle-dark text-ink-secondary-light dark:text-ink-secondary-dark hover:bg-surface-muted-light dark:hover:bg-surface-muted-dark transition"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {editing ? (
        <form onSubmit={handleSaveGoals} className="space-y-3 pt-1">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-display font-bold text-ink-muted-light dark:text-ink-muted-dark mb-1">
                Tasks
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={taskGoalInput}
                onChange={(e) => setTaskGoalInput(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono rounded-lg border border-border-subtle-light dark:border-border-subtle-dark bg-canvas-light dark:bg-canvas-dark outline-none focus:border-duo-green"
              />
            </div>
            <div>
              <label className="block text-[11px] font-display font-bold text-ink-muted-light dark:text-ink-muted-dark mb-1">
                Focus (m)
              </label>
              <input
                type="number"
                min="10"
                max="360"
                step="5"
                value={focusGoalInput}
                onChange={(e) => setFocusGoalInput(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono rounded-lg border border-border-subtle-light dark:border-border-subtle-dark bg-canvas-light dark:bg-canvas-dark outline-none focus:border-duo-blue"
              />
            </div>
            <div>
              <label className="block text-[11px] font-display font-bold text-ink-muted-light dark:text-ink-muted-dark mb-1">
                Notes
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={notesGoalInput}
                onChange={(e) => setNotesGoalInput(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono rounded-lg border border-border-subtle-light dark:border-border-subtle-dark bg-canvas-light dark:bg-canvas-dark outline-none focus:border-duo-amber"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="btn-duo-white px-3 py-1.5 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="btn-duo-green px-3.5 py-1.5 text-xs">
              Save Goals
            </button>
          </div>
        </form>
      ) : (
        <div className="flex items-center gap-5">
          <div className="relative w-[124px] h-[124px] shrink-0">
            <svg width="124" height="124" viewBox="0 0 124 124" className="-rotate-90">
              {rings.map((ring) => {
                const circumference = 2 * Math.PI * ring.radius;
                const offset = circumference * (1 - ring.ratio);
                return (
                  <g key={ring.label}>
                    <circle
                      cx="62"
                      cy="62"
                      r={ring.radius}
                      fill="none"
                      strokeWidth="8"
                      className={ring.track}
                    />
                    <circle
                      cx="62"
                      cy="62"
                      r={ring.radius}
                      fill="none"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={offset}
                      className={`${ring.stroke} transition-all duration-500`}
                    />
                  </g>
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="font-mono font-bold text-base text-ink-primary-light dark:text-ink-primary-dark tabular-nums">
                {overallPct}%
              </span>
              <span className="text-[9px] font-display font-bold uppercase tracking-wider text-ink-muted-light dark:text-ink-muted-dark">
                Done
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-2.5">
            {rings.map((ring) => {
              const Icon = ring.icon;
              return (
                <div key={ring.label} className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-display font-bold text-ink-primary-light dark:text-ink-primary-dark whitespace-nowrap">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${ring.textClass}`} />
                    <span>{ring.label}</span>
                  </span>
                  <span className={`font-mono font-semibold tabular-nums whitespace-nowrap ${ring.textClass}`}>
                    {ring.valueText}
                  </span>
                </div>
              );
            })}
            <p className="text-[11px] text-ink-muted-light dark:text-ink-muted-dark pt-0.5">
              {totalTasks} total task{totalTasks === 1 ? '' : 's'} tracked
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
