// ============================================================
// FitPath — Supabase integration
// Auth + data sync. Falls back gracefully to guest mode.
// ============================================================

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://anxdxtjacegnjpltegxe.supabase.co';
const SUPABASE_KEY = 'sb_publishable_vHFoqufhASUnEuIW7ceG_g_ix6UpELE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'fitpath_auth',
  },
});

let _available = null;

/** Check whether Supabase is reachable. Caches result. */
export async function isAvailable() {
  if (_available !== null) return _available;
  try {
    const { error } = await supabase.from('profiles').select('id').limit(1);
    _available = !error || error.code !== 'PGRST301';
  } catch {
    _available = false;
  }
  return _available;
}

// ------------------------------------------------------------
// Auth
// ------------------------------------------------------------
export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) return null;
  return data.session;
}

export async function signUp({ email, password, name, role = 'student' }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, role } },
  });
  if (error) throw error;
  return data;
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export function onAuthChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}

// ------------------------------------------------------------
// Profile
// ------------------------------------------------------------
export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

export async function updateProfile(userId, patch) {
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ------------------------------------------------------------
// Sessions
// ------------------------------------------------------------
export async function upsertSession(session) {
  const { data, error } = await supabase
    .from('sessions')
    .upsert({
      id: session.id,
      user_id: (await supabase.auth.getUser()).data.user?.id,
      week: session.week,
      day_index: session.dayIndex,
      title: session.title,
      started_at: new Date(session.startedAt).toISOString(),
      ended_at: session.endedAt ? new Date(session.endedAt).toISOString() : null,
      status: session.status,
      duration_sec: session.durationSec || 0,
      coherence: session.coherence || null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function upsertLog(log) {
  const { data, error } = await supabase
    .from('set_logs')
    .upsert({
      id: log.id,
      session_id: log.sessionId,
      exercise_id: log.exerciseId,
      set_index: log.setIndex,
      weight: log.weight,
      reps: log.reps,
      rpe: log.rpe,
      ts: new Date(log.ts).toISOString(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ------------------------------------------------------------
// Coach side
// ------------------------------------------------------------
export async function listStudents(coachId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, avatar, coherence, missed, last_seen, note, needs_attention')
    .eq('role', 'student')
    .eq('coach_id', coachId)
    .order('needs_attention', { ascending: false })
    .order('coherence', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function sendNudge({ studentId, tone, text, coachId }) {
  const { data, error } = await supabase
    .from('nudges')
    .insert({
      student_id: studentId,
      coach_id: coachId,
      tone,
      text,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchClips(studentId) {
  const { data, error } = await supabase
    .from('clips')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateClipStatus(clipId, status, note) {
  const { data, error } = await supabase
    .from('clips')
    .update({ status, coach_note: note })
    .eq('id', clipId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ------------------------------------------------------------
// Leaderboard
// ------------------------------------------------------------
export async function fetchLeaderboard(group = 'A') {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('*')
    .eq('group_name', group)
    .order('score', { ascending: false })
    .limit(20);
  if (error) throw error;
  return data || [];
}

// ------------------------------------------------------------
// Sync helper — called on reconnect
// ------------------------------------------------------------
export async function syncAll() {
  const session = await getSession();
  if (!session) return { skipped: true };
  const user = session.user;
  // Best-effort sync of profile
  try {
    await updateProfile(user.id, { last_seen: new Date().toISOString() });
  } catch {}
  return { userId: user.id };
}
