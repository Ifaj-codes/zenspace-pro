'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { playAlarmMelody } from '../lib/sound';
import { BellRing, X } from 'lucide-react';

export default function AlarmMonitor() {
  const { isAuthenticated } = useAuth();
  const [alarms, setAlarms] = useState([]);
  const [activeAlert, setActiveAlert] = useState(null);

  const loadAlarms = useCallback(async () => {
    if (!isAuthenticated) {
      setAlarms([]);
      return;
    }
    try {
      const res = await api.getAlarms();
      if (res.success) setAlarms(res.data || []);
    } catch {
      // Ignore offline errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadAlarms();
    const onRefresh = () => loadAlarms();
    window.addEventListener('zenspace-alarms-updated', onRefresh);
    return () => window.removeEventListener('zenspace-alarms-updated', onRefresh);
  }, [loadAlarms]);

  useEffect(() => {
    if (!isAuthenticated || alarms.length === 0) return;

    const checkAlarms = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHM = `${hh}:${mm}`;
      const todayKey = now.toISOString().split('T')[0];

      for (const alarm of alarms) {
        if (!alarm.enabled || alarm.alarmTime !== currentHM) continue;
        const firedStorageKey = `zenspace_alarm_fired_${alarm._id}_${todayKey}_${currentHM}`;
        if (sessionStorage.getItem(firedStorageKey)) continue;

        sessionStorage.setItem(firedStorageKey, '1');
        playAlarmMelody();
        setActiveAlert({ title: alarm.title, time: alarm.alarmTime });

        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('ZenSpace Reminder', { body: `${alarm.title} (${alarm.alarmTime})` });
          } catch {
            // Ignore notification failures
          }
        }
      }
    };

    checkAlarms();
    const timer = setInterval(checkAlarms, 15000);
    return () => clearInterval(timer);
  }, [isAuthenticated, alarms]);

  if (!activeAlert) return null;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-xs w-full card-duo p-4 border-2 border-duo-amber shadow-lg flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl bg-duo-amberTint dark:bg-amber-950/50 text-duo-amberDark dark:text-amber-300 flex items-center justify-center shrink-0">
        <BellRing className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-display font-extrabold text-xs uppercase tracking-wider text-duo-amberDark dark:text-amber-300">
          Reminder · {activeAlert.time}
        </p>
        <p className="font-display font-bold text-sm text-ink-primary-light dark:text-ink-primary-dark mt-0.5 truncate">
          {activeAlert.title}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setActiveAlert(null)}
        aria-label="Dismiss reminder"
        className="p-1 rounded-lg text-ink-muted-light hover:text-ink-primary-light"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
