const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api';

const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('zenspace_token');
  }
  return null;
};

export const setAuthToken = (token) => {
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('zenspace_token', token);
    } else {
      localStorage.removeItem('zenspace_token');
    }
  }
};

// Local-first browser cache so serverless cold-starts never erase a user's items
const getUserStorageKey = () => {
  if (typeof window === 'undefined') return 'zenspace_cache_guest';
  try {
    const raw = localStorage.getItem('zenspace_user');
    const u = raw ? JSON.parse(raw) : null;
    return `zenspace_cache_${u?.email || 'guest'}`;
  } catch {
    return 'zenspace_cache_guest';
  }
};

export const readLocalCache = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(getUserStorageKey());
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const writeLocalCache = (patch) => {
  if (typeof window === 'undefined') return;
  try {
    const existing = readLocalCache() || {};
    localStorage.setItem(getUserStorageKey(), JSON.stringify({ ...existing, ...patch }));
  } catch {
    // ignore quota errors
  }
};

export const clearLocalCache = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(getUserStorageKey());
  } catch {
    // ignore
  }
};

// Watch-style Focus Telemetry & Goals stored per user
export const getFocusStats = () => {
  const fallback = {
    focusMinutesToday: 25,
    dailyTaskGoal: 4,
    dailyFocusGoal: 60,
    dailyNotesGoal: 2,
    weeklyMinutes: [30, 45, 25, 60, 50, 40, 25], // Mon..Sun baseline wave
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const cache = readLocalCache();
    return cache?.focusStats ? { ...fallback, ...cache.focusStats } : fallback;
  } catch {
    return fallback;
  }
};

export const saveFocusStats = (updates) => {
  const current = getFocusStats();
  const next = { ...current, ...updates };
  writeLocalCache({ focusStats: next });
  if (getAuthToken()) {
    request('/focus-stats', {
      method: 'PUT',
      body: JSON.stringify(next),
    }).catch(() => {});
  }
  return next;
};

const request = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const url = `${API_BASE}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'An error occurred during API request.');
  }

  return data;
};

export const api = {
  // Auth
  login: (credentials) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  register: (userData) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  getMe: () => request('/auth/me'),

  updateProfile: (updates) =>
    request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  getFocusStatsRemote: async () => {
    try {
      const res = await request('/focus-stats');
      if (res.success && res.data) {
        writeLocalCache({ focusStats: res.data });
        return res.data;
      }
    } catch {
      // Fallback to cached focus stats if offline
    }
    return getFocusStats();
  },

  reseedDemo: async () => {
    clearLocalCache();
    return request('/auth/reseed', { method: 'POST' });
  },

  // Tasks (Postgres-authoritative with offline browser fallback)
  getTasks: async (params = {}) => {
    let list;
    try {
      const res = await request('/tasks');
      list = res.data || [];
      writeLocalCache({ tasks: list });
    } catch {
      list = readLocalCache()?.tasks || [];
    }
    let filtered = [...list];
    if (params.priority && params.priority !== 'All') {
      filtered = filtered.filter((t) => t.priority === params.priority);
    }
    if (params.status && params.status !== 'All') {
      filtered = filtered.filter((t) => t.status === params.status);
    }
    if (params.search) {
      const s = params.search.toLowerCase();
      filtered = filtered.filter((t) => t.title.toLowerCase().includes(s));
    }
    return { success: true, data: filtered };
  },

  createTask: async (taskData) => {
    const res = await request('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
    const created = res.data;
    const cache = readLocalCache() || {};
    writeLocalCache({ tasks: [created, ...(cache.tasks || [])] });
    return { success: true, data: created };
  },

  updateTask: async (id, updates) => {
    const res = await request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    const updatedItem = res.data;
    const cache = readLocalCache() || {};
    writeLocalCache({
      tasks: (cache.tasks || []).map((t) => (t._id === id ? updatedItem : t)),
    });
    return { success: true, data: updatedItem };
  },

  toggleTask: async (id) => {
    const res = await request(`/tasks/${id}/toggle`, { method: 'PATCH' });
    const toggled = res.data;
    const cache = readLocalCache() || {};
    writeLocalCache({
      tasks: (cache.tasks || []).map((t) => (t._id === id ? toggled : t)),
    });
    return { success: true, data: toggled };
  },

  deleteTask: async (id) => {
    await request(`/tasks/${id}`, { method: 'DELETE' });
    const cache = readLocalCache() || {};
    writeLocalCache({ tasks: (cache.tasks || []).filter((t) => t._id !== id) });
    return { success: true, message: 'Deleted' };
  },

  // Events (Postgres-authoritative with offline browser fallback)
  getEvents: async (params = {}) => {
    let list;
    try {
      const res = await request('/events');
      list = res.data || [];
      writeLocalCache({ events: list });
    } catch {
      list = readLocalCache()?.events || [];
    }
    let filtered = [...list];
    if (params.category && params.category !== 'All') {
      filtered = filtered.filter((e) => e.category === params.category);
    }
    return { success: true, data: filtered };
  },

  createEvent: async (eventData) => {
    const res = await request('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
    const created = res.data;
    const cache = readLocalCache() || {};
    writeLocalCache({ events: [created, ...(cache.events || [])] });
    return { success: true, data: created };
  },

  updateEvent: async (id, updates) => {
    const res = await request(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    const updatedItem = res.data;
    const cache = readLocalCache() || {};
    writeLocalCache({
      events: (cache.events || []).map((e) => (e._id === id ? updatedItem : e)),
    });
    return { success: true, data: updatedItem };
  },

  deleteEvent: async (id) => {
    await request(`/events/${id}`, { method: 'DELETE' });
    const cache = readLocalCache() || {};
    writeLocalCache({ events: (cache.events || []).filter((e) => e._id !== id) });
    return { success: true, message: 'Deleted' };
  },

  // Notes (Postgres-authoritative with offline browser fallback)
  getNotes: async (params = {}) => {
    let list;
    try {
      const res = await request('/notes');
      list = res.data || [];
      writeLocalCache({ notes: list });
    } catch {
      list = readLocalCache()?.notes || [];
    }
    const tagsSet = new Set();
    list.forEach((n) => n.tags?.forEach((t) => tagsSet.add(t)));

    let filtered = [...list];
    if (params.tag && params.tag !== 'All') {
      filtered = filtered.filter((n) => n.tags && n.tags.includes(params.tag));
    }
    if (params.search) {
      const s = params.search.toLowerCase();
      filtered = filtered.filter(
        (n) => n.title.toLowerCase().includes(s) || n.content.toLowerCase().includes(s)
      );
    }
    return {
      success: true,
      availableTags: Array.from(tagsSet),
      data: filtered,
    };
  },

  createNote: async (noteData) => {
    const cleanTags = Array.isArray(noteData.tags)
      ? noteData.tags
      : typeof noteData.tags === 'string'
      ? noteData.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];
    const res = await request('/notes', {
      method: 'POST',
      body: JSON.stringify({ ...noteData, tags: cleanTags }),
    });
    const created = res.data;
    const cache = readLocalCache() || {};
    writeLocalCache({ notes: [created, ...(cache.notes || [])] });
    return { success: true, data: created };
  },

  updateNote: async (id, updates) => {
    const res = await request(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    const updatedItem = res.data;
    const cache = readLocalCache() || {};
    writeLocalCache({
      notes: (cache.notes || []).map((n) => (n._id === id ? updatedItem : n)),
    });
    return { success: true, data: updatedItem };
  },

  deleteNote: async (id) => {
    await request(`/notes/${id}`, { method: 'DELETE' });
    const cache = readLocalCache() || {};
    writeLocalCache({ notes: (cache.notes || []).filter((n) => n._id !== id) });
    return { success: true, message: 'Deleted' };
  },

  // Synchronization & Dashboard (computed cleanly from unified cache)
  getCalendarSync: async (params = {}) => {
    const [eRes, tRes] = await Promise.all([api.getEvents(), api.getTasks()]);
    let events = eRes.data || [];
    let tasks = tRes.data || [];

    if (params.month) {
      events = events.filter((e) => e.date && e.date.startsWith(params.month));
      tasks = tasks.filter((t) => t.dueDate && t.dueDate.startsWith(params.month));
    }

    const taskDeadlines = tasks.map((t) => ({
      _id: `task-deadline-${t._id}`,
      originalTaskId: t._id,
      itemType: 'task-deadline',
      title: t.title,
      description: t.description,
      date: t.dueDate,
      priority: t.priority,
      status: t.status,
      courseCode: t.courseCode,
      category: 'Deadline',
      isTaskDeadline: true,
    }));

    const formattedEvents = events.map((e) => ({
      _id: e._id,
      itemType: 'event',
      title: e.title,
      description: e.description,
      date: e.date,
      startTime: e.startTime,
      endTime: e.endTime,
      category: e.category,
      location: e.location,
      isTaskDeadline: false,
    }));

    return {
      success: true,
      data: {
        events: formattedEvents,
        taskDeadlines,
        combined: [...formattedEvents, ...taskDeadlines],
      },
    };
  },

  getDashboardOverview: async () => {
    const [tRes, eRes, nRes] = await Promise.all([
      api.getTasks(),
      api.getEvents(),
      api.getNotes(),
    ]);
    const tasks = tRes.data || [];
    const events = eRes.data || [];
    const notes = nRes.data || [];
    const today = new Date().toISOString().split('T')[0];

    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
    const pendingTasks = tasks.filter((t) => t.status !== 'completed');

    return {
      success: true,
      data: {
        summary: {
          totalTasks: tasks.length,
          completedTasks,
          pendingTasksCount: pendingTasks.length,
          highPriorityPending: pendingTasks.filter((t) => t.priority === 'High').length,
          todayTasksCount: tasks.filter((t) => t.dueDate === today).length,
          todayEventsCount: events.filter((e) => e.date === today).length,
          totalNotes: notes.length,
          completionRate: tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0,
        },
        todaySchedule: {
          date: today,
          events: events.filter((e) => e.date === today),
          tasksDue: tasks.filter((t) => t.dueDate === today),
        },
        recentNotes: notes.slice(0, 4),
        pinnedNotes: notes.filter((n) => n.isPinned),
      },
    };
  },

  getHealth: () => request('/health'),

  // Focus Sessions (Week 4)
  getFocusSessions: async () => {
    try {
      const res = await request('/focus-sessions');
      if (res.success && res.data) {
        writeLocalCache({
          focusSessions: res.data.sessions || [],
          focusStats: res.data.focusStats || getFocusStats(),
        });
        return { success: true, data: res.data };
      }
    } catch {
      // Offline fallback
    }
    const cache = readLocalCache() || {};
    return {
      success: true,
      data: {
        sessions: cache.focusSessions || [],
        focusStats: cache.focusStats || getFocusStats(),
      },
    };
  },

  logFocusSession: async (sessionData) => {
    const res = await request('/focus-sessions', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    });
    const cache = readLocalCache() || {};
    const nextSessions = [res.data.session, ...(cache.focusSessions || [])];
    writeLocalCache({
      focusSessions: nextSessions,
      focusStats: res.data.focusStats || getFocusStats(),
    });
    return { success: true, data: res.data };
  },

  deleteFocusSession: async (id) => {
    await request(`/focus-sessions/${id}`, { method: 'DELETE' });
    const cache = readLocalCache() || {};
    writeLocalCache({
      focusSessions: (cache.focusSessions || []).filter((s) => s._id !== id),
    });
    return { success: true, message: 'Deleted' };
  },

  // Alarms & Reminders (Week 5)
  getAlarms: async () => {
    try {
      const res = await request('/alarms');
      if (res.success) {
        writeLocalCache({ alarms: res.data || [] });
        return { success: true, data: res.data || [] };
      }
    } catch {
      // Offline fallback
    }
    return { success: true, data: readLocalCache()?.alarms || [] };
  },

  createAlarm: async (alarmData) => {
    const res = await request('/alarms', {
      method: 'POST',
      body: JSON.stringify(alarmData),
    });
    const cache = readLocalCache() || {};
    writeLocalCache({ alarms: [...(cache.alarms || []), res.data] });
    return { success: true, data: res.data };
  },

  updateAlarm: async (id, updates) => {
    const res = await request(`/alarms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    const cache = readLocalCache() || {};
    writeLocalCache({
      alarms: (cache.alarms || []).map((a) => (a._id === id ? res.data : a)),
    });
    return { success: true, data: res.data };
  },

  deleteAlarm: async (id) => {
    await request(`/alarms/${id}`, { method: 'DELETE' });
    const cache = readLocalCache() || {};
    writeLocalCache({
      alarms: (cache.alarms || []).filter((a) => a._id !== id),
    });
    return { success: true, message: 'Deleted' };
  },
};
