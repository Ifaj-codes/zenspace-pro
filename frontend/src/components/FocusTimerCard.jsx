'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import CleanSelect from './CleanSelect';
import { api } from '../lib/api';
import { playPopSound, playSuccessChime } from '../lib/sound';
import { Play, Pause, RotateCcw, Check, Timer, ArrowRight, Coffee } from 'lucide-react';

const FOCUS_PRESETS = [5, 15, 25, 45];
const MODES = [
  { id: 'Focus', label: 'Focus', defaultMin: 25 },
  { id: 'Short Break', label: 'Short Break', defaultMin: 5 },
  { id: 'Long Break', label: 'Long Break', defaultMin: 15 },
];

export default function FocusTimerCard({
  tasks = [],
  compact = false,
  focusMinutesToday = 0,
  dailyFocusGoal = 60,
  onSessionLogged,
}) {
  const [mode, setMode] = useState('Focus');
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusLabel, setStatusLabel] = useState('READY');

  const timerRef = useRef(null);
  const completedRef = useRef(false);

  const pendingTasks = tasks.filter((t) => t.status !== 'completed');
  const taskOptions = [
    { value: '', label: 'General Focus Session' },
    ...pendingTasks.map((t) => ({ value: t._id, label: t.title })),
  ];

  const totalSeconds = selectedMinutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const progress = totalSeconds > 0 ? elapsedSeconds / totalSeconds : 0;

  const radius = compact ? 44 : 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const persistSession = async (durationMinutes) => {
    if (saving) return;
    setSaving(true);
    try {
      const linked = pendingTasks.find((t) => t._id === selectedTaskId);
      const res = await api.logFocusSession({
        taskId: linked?._id || '',
        taskTitle: linked?.title || (mode === 'Focus' ? 'General Focus Session' : `${mode} Break`),
        mode,
        durationMinutes,
      });
      playSuccessChime();
      setStatusLabel('LOGGED');
      if (res.success && onSessionLogged) {
        onSessionLogged(res.data, durationMinutes, mode);
      }
    } catch (err) {
      console.error('Failed to log focus session:', err);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!running) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    completedRef.current = false;
    setStatusLabel(mode === 'Focus' ? 'FOCUSING' : 'BREAK');

    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setRunning(false);
          if (!completedRef.current) {
            completedRef.current = true;
            persistSession(selectedMinutes);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running, mode, selectedMinutes]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (running) {
      document.title = `${formatTime(secondsLeft)} • ${mode} — ZenSpace`;
    } else {
      document.title = 'ZenSpace — Task, Calendar & Notes Workspace';
    }
    return () => {
      document.title = 'ZenSpace — Task, Calendar & Notes Workspace';
    };
  }, [running, secondsLeft, mode]);

  const handleModeChange = (nextMode) => {
    playPopSound();
    setRunning(false);
    const found = MODES.find((m) => m.id === nextMode) || MODES[0];
    setMode(found.id);
    setSelectedMinutes(found.defaultMin);
    setSecondsLeft(found.defaultMin * 60);
    setStatusLabel('READY');
  };

  const handlePresetSelect = (mins) => {
    playPopSound();
    setRunning(false);
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
    setStatusLabel('READY');
  };

  const handleToggleRun = () => {
    playPopSound();
    if (secondsLeft === 0) {
      setSecondsLeft(selectedMinutes * 60);
    }
    setRunning((prev) => {
      const next = !prev;
      if (!next && secondsLeft > 0) setStatusLabel('PAUSED');
      return next;
    });
  };

  const handleReset = () => {
    playPopSound();
    setRunning(false);
    setSecondsLeft(selectedMinutes * 60);
    setStatusLabel('READY');
  };

  const handleCompleteNow = () => {
    if (saving) return;
    setRunning(false);
    const elapsedMins = Math.round(elapsedSeconds / 60);
    const loggedMins = elapsedMins >= 1 ? elapsedMins : selectedMinutes;
    setSecondsLeft(selectedMinutes * 60);
    persistSession(loggedMins);
  };

  const svgSize = compact ? 104 : 124;
  const center = svgSize / 2;

  return (
    <div className="card-duo p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-duo-greenTint dark:bg-duo-greenTintDark border border-[#b7ea96] dark:border-[#3c6e26] flex items-center justify-center shrink-0">
            {mode === 'Focus' ? (
              <Timer className="w-4 h-4 text-duo-greenDark dark:text-duo-green" />
            ) : (
              <Coffee className="w-4 h-4 text-duo-blueDark dark:text-duo-blue" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-extrabold text-base text-ink-primary-light dark:text-ink-primary-dark leading-tight">
              Pomodoro Timer
            </h2>
            <p className="text-[11px] font-medium text-ink-muted-light dark:text-ink-muted-dark font-mono">
              {focusMinutesToday} / {dailyFocusGoal} min today
            </p>
          </div>
        </div>

        {compact && (
          <Link
            href="/focus"
            className="text-xs font-display font-bold text-duo-greenDark dark:text-duo-green hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Sessions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 bg-surface-muted-light dark:bg-surface-muted-dark p-1 rounded-xl border border-border-subtle-light dark:border-border-subtle-dark">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => handleModeChange(m.id)}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-display font-bold transition truncate ${
              mode === m.id
                ? 'bg-white dark:bg-surface-dark text-duo-greenDark dark:text-duo-green shadow-sm'
                : 'text-ink-muted-light dark:text-ink-muted-dark hover:text-ink-primary-light dark:hover:text-ink-primary-dark'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Preset Durations (Focus Mode) */}
      {mode === 'Focus' && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-display font-bold uppercase tracking-wider text-ink-muted-light dark:text-ink-muted-dark">
            Sprint
          </span>
          <div className="flex items-center gap-1.5">
            {FOCUS_PRESETS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => handlePresetSelect(mins)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition ${
                  selectedMinutes === mins
                    ? 'bg-duo-blueTint dark:bg-[#172e3a] text-duo-blueDark dark:text-duo-blue border-duo-blue/40'
                    : 'bg-surface-muted-light dark:bg-surface-muted-dark text-ink-secondary-light dark:text-ink-secondary-dark border-border-subtle-light dark:border-border-subtle-dark hover:border-border-strong-light'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Task Selector */}
      {mode === 'Focus' && (
        <CleanSelect
          value={selectedTaskId}
          onChange={setSelectedTaskId}
          ariaLabel="Focus task"
          buttonClassName="w-full h-10 px-3 text-xs font-display font-bold rounded-xl bg-surface-muted-light dark:bg-surface-muted-dark border border-border-subtle-light dark:border-border-subtle-dark text-ink-primary-light dark:text-ink-primary-dark hover:border-border-strong-light cursor-pointer"
          options={taskOptions}
        />
      )}

      {/* Countdown Gauge & Controls */}
      <div className="flex items-center justify-between gap-4 pt-1">
        <div className="relative flex items-center justify-center shrink-0" style={{ width: svgSize, height: svgSize }}>
          <svg width={svgSize} height={svgSize} className="-rotate-90">
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              strokeWidth="8"
              className="stroke-[#e2ecde] dark:stroke-[#26382d]"
            />
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-all duration-500 ${
                mode === 'Focus' ? 'stroke-duo-green' : 'stroke-duo-blue'
              }`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono font-bold text-xl tracking-tight text-ink-primary-light dark:text-ink-primary-dark tabular-nums">
              {formatTime(secondsLeft)}
            </span>
            <span className="text-[10px] font-display font-extrabold tracking-wider text-ink-muted-light dark:text-ink-muted-dark">
              {statusLabel}
            </span>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-2 min-w-0">
          <button
            type="button"
            onClick={handleToggleRun}
            className={`w-full h-11 px-4 rounded-xl font-display font-extrabold text-xs uppercase tracking-wide flex items-center justify-center gap-2 transition ${
              running
                ? 'bg-duo-amber hover:bg-duo-amberDark text-white shadow-sm'
                : 'btn-duo-green'
            }`}
          >
            {running ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>{statusLabel === 'PAUSED' ? 'Resume' : 'Start'}</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleReset}
              title="Reset timer"
              className="btn-duo-white h-10 px-3 text-xs flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleCompleteNow}
              disabled={saving}
              title="Complete and log session"
              className="h-10 px-3 rounded-xl border border-[#b7ea96] dark:border-[#3c6e26] bg-duo-greenTint dark:bg-duo-greenTintDark text-duo-greenDark dark:text-duo-green font-display font-bold text-xs flex items-center justify-center gap-1.5 hover:opacity-90 transition disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.75]" />
              <span>{saving ? 'Saving' : 'Log'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
