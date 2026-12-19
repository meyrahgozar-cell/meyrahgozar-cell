// ============================================================
// FitPath — Supabase integration (resilient to CDN failure)
// Uses dynamic import so a blocked CDN doesn't kill the app.
// ============================================================

const SUPABASE_URL = 'https://anxdxtjacegnjpltegxe.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vHFoqufhASUnEuIW7ceG_g_ix6UpELE';
const CDN_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

let _client = null;
let _clientPromise = null;

/** Lazily load the Supabase client. Returns null if unavailable. */
async function getClient() {
  if (_client) return _client;
  if (!_clientPromise) {
    _clientPromise = import(/* @vite-ignore */ CDN_URL)
      .then(mod => {
        _client = mod.createClient(SUPABASE_URL, SUPABASE_KEY, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            storageKey: 'fitpath_auth',
          },
        });
        console.log('[supabase] client ready');
        return _client;
      })
      .catch(err => {
        console.warn('[supabase] CDN failed — running in guest-only mode', err);
        return null;
      });
  }
  return _clientPromise;
}

async function withClient(fn) {
  const c = await getClient();
  if (!c) throw new Error('supabase unavailable');
  return fn(c);
}

// ------------------------------------------------------------
// Availability
// ------------------------------------------------------------
let _available = null;
export async function isAvailable() {
  if (_available !== null) return _available;
  try {
    const c = await getClient();
    if (!c) { _available = false; return false; }
    const { error } = await c.from('profiles').select('id').limit(1);
    _available = !error;
  } catch {
    _available = false;
  }
  return _available;
}

// ------------------------------------------------------------
// Auth
// ------------------------------------------------------------
export async function getSession() {
  return withClient(async (c) => {
    const { data, error } = await c.auth.getSession();
    if (error) return null;
    return data.session;
  });
}

export async function signUp({ email, password, name, role = 'student' }) {
  return withClient(async (c) => {
    const { data, error } = await c.auth.signUp({
      email, password,
      options: { data: { name, role } },
    });
    if (error) throw error;
    return data;
  });
}

export async function signIn({ email, password }) {
  return withClient(async (c) => {
    const { data, error } = await c.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  });
}

export async function signOut() {
  return withClient(async (c) => {
    const { error } = await c.auth.signOut();
    if (error) throw error;
  });
}

export function onAuthChange(callback) {
  let unsub = () => {};
  getClient().then(c => {
    if (!c) return;
    const { data } = c.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });
    unsub = () => data.subscription.unsubscribe();
  }).catch(() => {});
  return () => unsub();
}

// ------------------------------------------------------------
// Profile
// ------------------------------------------------------------
export async function fetchProfile(userId) {
  return withClient(async (c) => {
    const { data, error } = await c.from('profiles').select('*').eq('id', userId).single();
    if (error) throw error;
    return data;
  });
}

export async function updateProfile(userId, patch) {
  return withClient(async (c) => {
    const { data, error } = await c.from('profiles').update(patch).eq('id', userId).select().single();
    if (error) throw error;
    return data;
  });
}

// ------------------------------------------------------------
// Sessions & logs
// ------------------------------------------------------------
export async function upsertSession(session) {
  return withClient(async (c) => {
    const { data: { user } } = await c.auth.getUser();
    const { data, error } = await c.from('sessions').upsert({
      id: session.id,
      user_id: user?.id,
      week: session.week,
      day_index: session.dayIndex,
      title: session.title,
      started_at: new Date(session.startedAt).toISOString(),
      ended_at: session.endedAt ? new Date(session.endedAt).toISOString() : null,
      status: session.status,
      duration_sec: session.durationSec || 0,
      coherence: session.coherence || null,
    }).select().single();
    if (error) throw error;
    return data;
  });
}

export async function upsertLog(log) {
  return withClient(async (c) => {
    const { data, error } = await c.from('set_logs').upsert({
      id: log.id,
      session_id: log.sessionId,
      exercise_id: log.exerciseId,
      set_index: log.setIndex,
      weight: log.weight,
      reps: log.reps,
      rpe: log.rpe,
      ts: new Date(log.ts).toISOString(),
    }).select().single();
    if (error) throw error;
    return data;
  });
}

// ------------------------------------------------------------
// Coach
// ------------------------------------------------------------
export async function listStudents(coachId) {
  return withClient(async (c) => {
    const { data, error } = await c.from('profiles')
      .select('id, name, avatar, coherence, missed, last_seen, note, needs_attention')
      .eq('role', 'student')
      .eq('coach_id', coachId)
      .order('needs_attention', { ascending: false })
      .order('coherence', { ascending: true });
    if (error) throw error;
    return data || [];
  });
}

export async function sendNudge({ studentId, tone, text, coachId }) {
  return withClient(async (c) => {
    const { data, error } = await c.from('nudges').insert({
      student_id: studentId, coach_id: coachId, tone, text,
    }).select().single();
    if (error) throw error;
    return data;
  });
}

export async function fetchClips(studentId) {
  return withClient(async (c) => {
    const { data, error } = await c.from('clips')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  });
}

export async function updateClipStatus(clipId, status, note) {
  return withClient(async (c) => {
    const { data, error } = await c.from('clips')
      .update({ status, coach_note: note })
      .eq('id', clipId)
      .select()
      .single();
    if (error) throw error;
    return data;
  });
}

// ------------------------------------------------------------
// Leaderboard
// ------------------------------------------------------------
export async function fetchLeaderboard(group = 'A') {
  return withClient(async (c) => {
    const { data, error } = await c.from('leaderboard')
      .select('*')
      .eq('group_name', group)
      .order('score', { ascending: false })
      .limit(20);
    if (error) throw error;
    return data || [];
  });
}

// ------------------------------------------------------------
// Sync
// ------------------------------------------------------------
export async function syncAll() {
  return withClient(async (c) => {
    const { data: { session } } = await c.auth.getSession();
    if (!session) return { skipped: true };
    try {
      await updateProfile(session.user.id, { last_seen: new Date().toISOString() });
    } catch {}
    return { userId: session.user.id };
  }).catch(() => ({ skipped: true }));
}
