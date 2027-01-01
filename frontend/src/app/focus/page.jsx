'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { api, getFocusStats, saveFocusStats } from '../../lib/api';
import { playPopSound } from '../../lib/sound';
import Navbar from '../../components/Navbar';
import FocusTimerCard from '../../components/FocusTimerCard';
import RemindersCard from '../../components/RemindersCard';
import CelebrationToast from '../../components/CelebrationToast';
import QuickAddModal from '../../components/QuickAddModal';
import {
  Timer,
  CheckSquare,
  Clock,
  Target,
  Trash2,
  Flame,
  Coffee,
} from 'lucide-react';

const GOAL_OPTIONS = [30, 60, 90, 120];

export default function FocusPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [focusStats, setFocusStats] = useState(getFocusStats());
  const [loading, setLoading] = useState(true);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', xp: 25 });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [tRes, fRes] = await Promise.all([
        api.getTasks(),
        api.getFocusSessions(),
      ]);
      if (tRes.success) setTasks(tRes.data);
      if (fRes.success && fRes.data) {
        setSessions(fRes.data.sessions || []);
        if (fRes.data.focusStats) setFocusStats(fRes.data.focusStats);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSessionLogged = (data, mins, mode) => {
    if (data?.session) {
      setSessions((prev) => [data.session, ...prev]);
    }
    if (data?.focusStats) {
      setFocusStats(data.focusStats);
    }
    setToast({
      visible: true,
      message: mode === 'Focus' ? `Logged ${mins}m focus sprint!` : `${mode} complete!`,
      xp: mode === 'Focus' ? Math.max(15, mins) : 10,
    });
    setTimeout(() => setToast((prev) => ({ ...prev, visible: false })), 2600);
  };

  const handleGoalChange = (goalMinutes) => {
    playPopSound();
    const updated = saveFocusStats({ dailyFocusGoal: goalMinutes });
    setFocusStats(updated);
  };

  const handleDeleteSession = async (id) => {
    playPopSound();
    setSessions((prev) => prev.filter((s) => s._id !== id));
    try {
      await api.deleteFocusSession(id);
    } catch {
      loadData();
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-canvas-light dark:bg-canvas-dark gap-3">
        <div className="w-12 h-12 rounded-2xl bg-duo-green text-white flex items-center justify-center shadow-sm">
          <CheckSquare className="w-6 h-6" />
        </div>
        <p className="font-display font-bold text-sm text-ink-secondary-light dark:text-ink-secondary-dark">
          {authLoading ? 'Loading ZenSpace...' : 'Opening Sign In...'}
        </p>
        {!authLoading && !isAuthenticated && (
          <Link href="/login" className="btn-duo-green px-4 py-2 text-xs">
            Continue to Login
          </Link>
        )}
      </div>
    );
  }

  const focusMinutesToday = Number(focusStats?.focusMinutesToday) || 0;
  const dailyFocusGoal = Number(focusStats?.dailyFocusGoal) || 60;
  const goalPct = Math.min(100, Math.round((focusMinutesToday / dailyFocusGoal) * 100));
  const focusSessionsCount = sessions.filter((s) => s.mode === 'Focus').length;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-canvas-light dark:bg-canvas-dark text-ink-primary-light dark:text-ink-primary-dark transition-colors">
      <Navbar
        onOpenQuickAdd={() => setQuickAddOpen(true)}
        onDataRefresh={loadData}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-7 py-6 sm:py-8 pb-24 md:pb-12 space-y-6">
        <header className="card-duo p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-duo-greenDark dark:text-duo-green">
              <Timer className="w-3.5 h-3.5" />
              <span>Pomodoro &amp; Session Tracking</span>
            </span>
            <h1 className="font-display font-black text-2xl sm:text-3xl tracking-tight text-ink-primary-light dark:text-ink-primary-dark">
              Focus Studio
            </h1>
            <p className="text-xs sm:text-sm text-ink-secondary-light dark:text-ink-secondary-dark">
              Link study sprints to pending tasks and track your daily focus minutes.
            </p>
          </div>

          <div className="w-full lg:w-72 bg-surface-muted-light dark:bg-surface-muted-dark p-4 rounded-xl border border-border-subtle-light dark:border-border-subtle-dark shrink-0">
            <div className="flex items-center justify-between text-xs font-display font-bold mb-2">
              <span className="flex items-center gap-1.5">
                <Target className="w-4 h-4 text-duo-green" />
                <span>Daily Focus Goal</span>
              </span>
              <span className="font-mono text-duo-greenDark dark:text-duo-green tabular-nums">
                {focusMinutesToday} / {dailyFocusGoal}m
              </span>
            </div>
            <div className="w-full h-3 bg-[#dfe9db] dark:bg-[#27382e] rounded-full overflow-hidden">
              <div
                className="h-full bg-duo-green rounded-full transition-all duration-500"
                style={{ width: `${Math.max(goalPct, focusMinutesToday > 0 ? 6 : 0)}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-2.5 gap-1">
              <span className="text-[11px] font-medium text-ink-muted-light dark:text-ink-muted-dark">
                Target:
              </span>
              <div className="flex items-center gap-1">
                {GOAL_OPTIONS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGoalChange(g)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold transition ${
                      dailyFocusGoal === g
                        ? 'bg-duo-green text-white'
                        : 'text-ink-muted-light dark:text-ink-muted-dark hover:text-ink-primary-light'
                    }`}
                  >
                    {g}m
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="card-duo p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted-light dark:text-ink-muted-dark">
              <span>Minutes Today</span>
              <Clock className="w-4 h-4 text-duo-green" />
            </div>
            <p className="font-display font-black text-2xl mt-1 tabular-nums">
              {focusMinutesToday}m
            </p>
          </div>

          <div className="card-duo p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted-light dark:text-ink-muted-dark">
              <span>Focus Sessions</span>
              <Flame className="w-4 h-4 text-duo-amber" />
            </div>
            <p className="font-display font-black text-2xl mt-1 tabular-nums">
              {focusSessionsCount}
            </p>
          </div>

          <div className="card-duo p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted-light dark:text-ink-muted-dark">
              <span>Goal Progress</span>
              <Target className="w-4 h-4 text-duo-blue" />
            </div>
            <p className="font-display font-black text-2xl mt-1 tabular-nums">
              {goalPct}%
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5">
            <FocusTimerCard
              tasks={tasks}
              focusMinutesToday={focusMinutesToday}
              dailyFocusGoal={dailyFocusGoal}
              onSessionLogged={handleSessionLogged}
            />
          </section>

          <section className="lg:col-span-7 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
                <span>Session History</span>
                <span className="px-2 py-0.5 rounded-full text-xs bg-duo-greenTint dark:bg-duo-greenTintDark text-duo-greenDark dark:text-duo-green font-mono">
                  {sessions.length}
                </span>
              </h2>
            </div>

            {loading ? (
              <div className="card-duo p-8 text-center text-xs text-ink-muted-light dark:text-ink-muted-dark">
                Loading sessions...
              </div>
            ) : sessions.length === 0 ? (
              <div className="card-duo p-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-xl bg-duo-greenTint dark:bg-duo-greenTintDark flex items-center justify-center mx-auto">
                  <Timer className="w-5 h-5 text-duo-greenDark dark:text-duo-green" />
                </div>
                <p className="font-display font-bold text-sm">No sessions logged yet</p>
                <p className="text-xs text-ink-muted-light dark:text-ink-muted-dark">
                  Start a Pomodoro sprint and click Log when finished to build your history.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {sessions.map((s) => (
                  <div
                    key={s._id}
                    className="card-duo p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          s.mode === 'Focus'
                            ? 'bg-duo-greenTint dark:bg-duo-greenTintDark text-duo-greenDark dark:text-duo-green'
                            : 'bg-duo-blueTint dark:bg-[#172e3a] text-duo-blueDark dark:text-duo-blue'
                        }`}
                      >
                        {s.mode === 'Focus' ? (
                          <Timer className="w-4 h-4" />
                        ) : (
                          <Coffee className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm text-ink-primary-light dark:text-ink-primary-dark truncate">
                          {s.taskTitle || 'General Focus Session'}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-ink-muted-light dark:text-ink-muted-dark mt-0.5">
                          <span className="font-semibold text-duo-greenDark dark:text-duo-green">
                            {s.mode}
                          </span>
                          <span>·</span>
                          <span className="font-mono">
                            {new Date(s.completedAt).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2.5 py-1 rounded-lg bg-surface-muted-light dark:bg-surface-muted-dark border border-border-subtle-light dark:border-border-subtle-dark font-mono font-bold text-xs tabular-nums">
                        {s.durationMinutes}m
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteSession(s._id)}
                        title="Remove session"
                        className="p-1.5 rounded-lg text-ink-muted-light hover:text-duo-coral hover:bg-duo-coralTint dark:hover:bg-rose-950/30 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <RemindersCard tasks={tasks} />
          </section>
        </div>
      </main>

      <QuickAddModal
        isOpen={quickAddOpen}
        initialTab="task"
        onClose={() => setQuickAddOpen(false)}
        onCreated={loadData}
      />

      <CelebrationToast
        visible={toast.visible}
        message={toast.message}
        xp={toast.xp}
      />
    </div>
  );
}
