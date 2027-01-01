'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { playAlarmMelody, playPopSound } from '../lib/sound';
import { Bell, Plus, Trash2, Volume2, CalendarClock } from 'lucide-react';

export default function RemindersCard({ tasks = [] }) {
  const [alarms, setAlarms] = useState([]);
  const [title, setTitle] = useState('');
  const [alarmTime, setAlarmTime] = useState('20:00');
  const [loading, setLoading] = useState(true);
  const [notifPerm, setNotifPerm] = useState('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPerm(Notification.permission);
    }
    let active = true;
    api.getAlarms()
      .then((res) => {
        if (active && res.success) setAlarms(res.data || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
  };

  const handleAddAlarm = async (e) => {
    e.preventDefault();
    if (!alarmTime) return;
    playPopSound();
    const label = title.trim() || 'Study Reminder';
    setTitle('');

    try {
      const res = await api.createAlarm({
        title: label,
        alarmTime,
        repeatDaily: true,
        enabled: true,
      });
      if (res.success && res.data) {
        setAlarms((prev) => [...prev, res.data]);
        window.dispatchEvent(new Event('zenspace-alarms-updated'));
      }
    } catch (err) {
      console.error('Failed to add alarm:', err);
    }
  };

  const handleToggleAlarm = async (alarm) => {
    playPopSound();
    const nextEnabled = !alarm.enabled;
    setAlarms((prev) =>
      prev.map((a) => (a._id === alarm._id ? { ...a, enabled: nextEnabled } : a))
    );
    try {
      await api.updateAlarm(alarm._id, { enabled: nextEnabled });
      window.dispatchEvent(new Event('zenspace-alarms-updated'));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAlarm = async (id) => {
    playPopSound();
    setAlarms((prev) => prev.filter((a) => a._id !== id));
    try {
      await api.deleteAlarm(id);
      window.dispatchEvent(new Event('zenspace-alarms-updated'));
    } catch (err) {
      console.error(err);
    }
  };

  const todayISO = new Date().toISOString().split('T')[0];
  const dueTasks = tasks
    .filter((t) => t.status !== 'completed' && t.dueDate && t.dueDate <= todayISO)
    .slice(0, 3);

  return (
    <div className="card-duo p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-duo-amberTint dark:bg-amber-950/40 border border-[#ffe0a6] dark:border-amber-800/50 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 text-duo-amberDark dark:text-amber-300" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-base text-ink-primary-light dark:text-ink-primary-dark leading-tight">
              Reminders &amp; Alarms
            </h2>
            <p className="text-[11px] text-ink-muted-light dark:text-ink-muted-dark">
              Daily study alerts and due-date reminders
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {notifPerm === 'default' && (
            <button
              type="button"
              onClick={handleRequestNotifications}
              className="px-2.5 py-1 rounded-lg text-[11px] font-display font-bold border border-border-subtle-light dark:border-border-subtle-dark hover:border-duo-green text-ink-secondary-light dark:text-ink-secondary-dark transition"
            >
              Allow Alerts
            </button>
          )}
          <button
            type="button"
            onClick={() => playAlarmMelody()}
            title="Preview alarm sound"
            className="p-2 rounded-xl border border-border-subtle-light dark:border-border-subtle-dark text-ink-secondary-light dark:text-ink-secondary-dark hover:bg-surface-muted-light dark:hover:bg-surface-muted-dark transition"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <form onSubmit={handleAddAlarm} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          placeholder="Reminder label..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 h-10 px-3 text-xs font-medium rounded-xl bg-surface-muted-light dark:bg-surface-muted-dark border border-border-subtle-light dark:border-border-subtle-dark focus:border-duo-green outline-none"
        />
        <div className="flex items-center gap-2">
          <input
            type="time"
            value={alarmTime}
            onChange={(e) => setAlarmTime(e.target.value)}
            required
            className="h-10 px-2.5 text-xs font-mono font-bold rounded-xl bg-surface-muted-light dark:bg-surface-muted-dark border border-border-subtle-light dark:border-border-subtle-dark focus:border-duo-green outline-none"
          />
          <button
            type="submit"
            className="btn-duo-green h-10 px-3.5 text-xs flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
            <span>Add</span>
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-xs text-ink-muted-light dark:text-ink-muted-dark">Loading reminders...</p>
      ) : alarms.length === 0 ? (
        <p className="text-xs text-ink-muted-light dark:text-ink-muted-dark">
          No alarms scheduled yet. Add one above to get notified.
        </p>
      ) : (
        <div className="space-y-2">
          {alarms.map((alarm) => (
            <div
              key={alarm._id}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-surface-muted-light/70 dark:bg-surface-muted-dark/70 border border-border-subtle-light dark:border-border-subtle-dark"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono font-bold text-sm text-ink-primary-light dark:text-ink-primary-dark tabular-nums">
                  {alarm.alarmTime}
                </span>
                <span
                  className={`text-xs font-display font-bold truncate ${
                    alarm.enabled
                      ? 'text-ink-primary-light dark:text-ink-primary-dark'
                      : 'line-through text-ink-muted-light dark:text-ink-muted-dark'
                  }`}
                >
                  {alarm.title}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleAlarm(alarm)}
                  aria-label={alarm.enabled ? 'Disable alarm' : 'Enable alarm'}
                  className={`w-10 h-5 rounded-full transition-colors p-0.5 ${
                    alarm.enabled ? 'bg-duo-green' : 'bg-[#cbd5c9] dark:bg-[#314438]'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                      alarm.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteAlarm(alarm._id)}
                  title="Delete alarm"
                  className="p-1.5 rounded-lg text-ink-muted-light hover:text-duo-coral hover:bg-duo-coralTint dark:hover:bg-rose-950/30 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {dueTasks.length > 0 && (
        <div className="pt-2 border-t border-border-subtle-light dark:border-border-subtle-dark space-y-1.5">
          <p className="text-[11px] font-display font-bold uppercase tracking-wider text-duo-coral flex items-center gap-1.5">
            <CalendarClock className="w-3.5 h-3.5" />
            <span>Due Today or Overdue ({dueTasks.length})</span>
          </p>
          {dueTasks.map((t) => (
            <div
              key={t._id}
              className="flex items-center justify-between gap-2 text-xs text-ink-secondary-light dark:text-ink-secondary-dark"
            >
              <span className="truncate font-medium">{t.title}</span>
              <span className="font-mono text-[11px] text-duo-coral shrink-0">{t.dueDate}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
