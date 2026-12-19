// ============================================================
// FitPath — state store
// Reactive state + localStorage persistence + sync queue
// ============================================================

const KEY = 'fitpath_state_v1';
const QUEUE_KEY = 'fitpath_queue_v1';

// ---- In-memory state ----
let state = null;
const listeners = new Set();

// ---- Default state ----
function defaultState() {
  return {
    version: 1,
    user: null,            // { id, email, role, name } — null in guest mode
    profile: null,         // { name, role, coachId }
    answers: null,         // onboarding answers
    plan: null,            // built plan
    sessions: [],          // [{ id, week, day, title, startedAt, endedAt, status, logs, durationSec, coherence }]
    currentSession: null,  // active session object
    logs: [],              // [{ id, sessionId, exerciseId, setIndex, weight, reps, rpe, ts }]
    settings: {
      showInLeaderboard: true,
      cameraEnabled: true,
      offlineMode: false,
      notifications: true,
    },
    progress: {
      currentWeek: 1,
      currentDay: 0,
      streak: 12,
      weightHistory: [
        { week: 1, kg: 79.6 }, { week: 2, kg: 79.1 }, { week: 3, kg: 78.7 },
        { week: 4, kg: 78.4 }, { week: 5, kg: 78.1 }, { week: 6, kg: 77.8 },
        { week: 7, kg: 77.4 }, { week: 8, kg: 77.2 },
      ],
    },
    coach: {
      selectedStudentId: null,
      nudgeTone: 'serious',
      nudgesSent: {},       // { studentId: [{ts}] } — for weekly cap
    },
    offlineQueue: [],       // pending writes for sync
    lastSyncAt: null,
  };
}

// ---- Persistence ----
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    // Merge with defaults so new fields don't break old state
    return { ...defaultState(), ...parsed, settings: { ...defaultState().settings, ...(parsed.settings || {}) } };
  } catch (e) {
    console.warn('[store] failed to load state', e);
    return defaultState();
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('[store] failed to save state', e);
  }
}

function loadQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveQueue() {
  try { localStorage.setItem(QUEUE_KEY, JSON.stringify(state.offlineQueue)); } catch {}
}

// ---- Init ----
export function initStore() {
  state = load();
  state.offlineQueue = loadQueue();
  // Recovery: if a session was left running for > 3 hours, mark as abandoned
  if (state.currentSession) {
    const age = Date.now() - (state.currentSession.startedAt || 0);
    if (age > 3 * 60 * 60 * 1000) {
      abandonCurrentSession('auto');
    }
  }
  return state;
}

// ---- Subscribe / notify ----
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  save();
  saveQueue();
  for (const fn of listeners) {
    try { fn(state); } catch (e) { console.error('[store] listener error', e); }
  }
}

// ---- Read ----
export function getState() { return state; }

// ---- Write (shallow) ----
export function setState(patch) {
  state = { ...state, ...patch };
  notify();
}

// ---- Specific actions ----
export function setAnswers(answers) {
  state.answers = answers;
  notify();
}

export function setPlan(plan) {
  state.plan = plan;
  notify();
}

export function setUser(user, profile) {
  state.user = user;
  state.profile = profile;
  notify();
}

export function clearUser() {
  state.user = null;
  state.profile = null;
  notify();
}

export function setSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  notify();
}

export function setCoach(patch) {
  state.coach = { ...state.coach, ...patch };
  notify();
}

// ---- Sessions ----
export function startSession(week, dayIndex) {
  const day = state.plan?.schedule?.find(d => d.dayIndex === dayIndex)
           || state.plan?.schedule?.[0];
  if (!day) return null;

  const id = 'sess_' + Date.now().toString(36);
  const session = {
    id,
    week: week || state.progress.currentWeek,
    dayIndex,
    title: day.title,
    startedAt: Date.now(),
    endedAt: null,
    status: 'active',
    logs: [],
    durationSec: 0,
    coherence: null,
  };
  state.currentSession = session;
  notify();
  return session;
}

export function logSet(exerciseId, setIndex, { weight, reps, rpe }) {
  if (!state.currentSession) return null;
  const log = {
    id: 'log_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    sessionId: state.currentSession.id,
    exerciseId,
    setIndex,
    weight: Number(weight) || 0,
    reps: Number(reps) || 0,
    rpe: Number(rpe) || 0,
    ts: Date.now(),
  };
  state.currentSession.logs.push(log);
  state.logs.push(log);

  // Queue for sync if offline (or always — sync layer will drain)
  if (!navigator.onLine) {
    state.offlineQueue.push({ type: 'logSet', payload: log });
  }
  notify();
  return log;
}

export function completeCurrentSession() {
  if (!state.currentSession) return null;
  const s = state.currentSession;
  s.endedAt = Date.now();
  s.status = 'done';
  s.durationSec = Math.round((s.endedAt - s.startedAt) / 1000);
  s.coherence = computeCoherence(s);

  state.sessions.push(s);
  state.currentSession = null;

  // Advance progress
  const daysPerWeek = state.plan?.days || 3;
  state.progress.currentDay = (state.progress.currentDay + 1) % daysPerWeek;
  if (state.progress.currentDay === 0) {
    state.progress.currentWeek = Math.min(12, state.progress.currentWeek + 1);
  }
  state.progress.streak += 1;

  notify();
  return s;
}

export function abandonCurrentSession(reason = 'manual') {
  if (!state.currentSession) return null;
  const s = state.currentSession;
  s.endedAt = Date.now();
  s.status = 'abandoned';
  s.durationSec = Math.round((s.endedAt - s.startedAt) / 1000);
  s.reason = reason;

  state.sessions.push(s);
  state.currentSession = null;
  notify();
  return s;
}

export function resumeSession(session) {
  if (!session) return null;
  state.currentSession = { ...session, status: 'active', endedAt: null };
  state.sessions = state.sessions.filter(s => s.id !== session.id);
  notify();
  return state.currentSession;
}

export function deleteSession(id) {
  state.sessions = state.sessions.filter(s => s.id !== id);
  notify();
}

// ---- Coherence computation ----
function computeCoherence(session) {
  if (!session.logs.length) return 0;
  const targetDuration = (state.plan?.duration || 45) * 60;
  const durationScore = Math.round(
    Math.max(0, 100 - Math.abs(targetDuration - session.durationSec) / targetDuration * 100)
  );

  // Rest cadence: compare gaps between consecutive logs of the same exercise
  const byEx = {};
  for (const l of session.logs) (byEx[l.exerciseId] ||= []).push(l);
  let restScores = [];
  for (const arr of Object.values(byEx)) {
    arr.sort((a, b) => a.ts - b.ts);
    for (let i = 1; i < arr.length; i++) {
      const gap = (arr[i].ts - arr[i - 1].ts) / 1000;
      const target = state.plan?.scheme?.rest || 90;
      restScores.push(Math.max(0, 100 - Math.abs(target - gap) / target * 100));
    }
  }
  const restScore = restScores.length
    ? Math.round(restScores.reduce((a, b) => a + b, 0) / restScores.length)
    : 0;

  // Order score: check logs are in the planned exercise order
  const plannedIds = (state.plan?.schedule?.[session.dayIndex]?.exercises || []).map(e => e.exerciseId);
  let orderScore = 100;
  if (plannedIds.length) {
    const seenOrder = [];
    for (const l of session.logs) {
      if (seenOrder[seenOrder.length - 1] !== l.exerciseId) seenOrder.push(l.exerciseId);
    }
    let inversions = 0;
    for (let i = 0; i < seenOrder.length; i++) {
      const pi = plannedIds.indexOf(seenOrder[i]);
      if (pi === -1) continue;
      for (let j = i + 1; j < seenOrder.length; j++) {
        const pj = plannedIds.indexOf(seenOrder[j]);
        if (pj !== -1 && pj < pi) inversions++;
      }
    }
    orderScore = Math.max(0, 100 - inversions * 20);
  }

  const timerScore = 92; // placeholder — real implementation would track timer skips
  const overall = Math.round((durationScore + restScore + timerScore + orderScore) / 4);

  return {
    overall,
    duration: durationScore,
    rest: restScore,
    timer: timerScore,
    order: orderScore,
    inversions: orderScore < 100 ? 1 : 0,
  };
}

// ---- Offline queue ----
export function drainQueue(handler) {
  const q = state.offlineQueue;
  if (!q.length) return Promise.resolve(0);
  const remaining = [];
  let processed = 0;
  const promise = (async () => {
    for (const item of q) {
      try {
        await handler(item);
        processed++;
      } catch (e) {
        remaining.push(item);
      }
    }
    state.offlineQueue = remaining;
    notify();
    return processed;
  })();
  return promise;
}

// ---- Reset (for debugging) ----
export function resetStore() {
  localStorage.removeItem(KEY);
  localStorage.removeItem(QUEUE_KEY);
  state = defaultState();
  notify();
}
