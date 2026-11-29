import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import { clientEnv, isSupabaseConfigured } from './env';

const KEEPALIVE_STORAGE_KEY = 'lingua-last-keepalive-at';
const KEEPALIVE_INTERVAL_MS = 24 * 60 * 60 * 1000;

let client: SupabaseClient | null = null;

/**
 * Returns the singleton Supabase client when VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY are configured, or null in offline-only mode.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!client) {
    client = createClient(clientEnv.supabaseUrl, clientEnv.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        // PKCE keeps auth codes out of the URL fragment/history.
        flowType: 'pkce',
      },
    });
  }
  return client;
}

export async function getCurrentSession(): Promise<Session | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session ?? null;
}

export async function signInWithEmail(email: string, password: string) {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase is not configured.');
  return sb.auth.signInWithPassword({ email, password });
}

export async function signUpWithEmail(email: string, password: string) {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase is not configured.');
  return sb.auth.signUp({ email, password });
}

export async function signOut(): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  await sb.auth.signOut();
}

export async function uploadUserBackup(userId: string, jsonPayload: string): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const path = `${userId}/backup-latest.json`;
  const blob = new Blob([jsonPayload], { type: 'application/json' });
  const { error } = await sb.storage.from('lingua-backups').upload(path, blob, {
    upsert: true,
    contentType: 'application/json',
  });
  return !error;
}

export async function downloadUserBackup(userId: string): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const path = `${userId}/backup-latest.json`;
  const { data, error } = await sb.storage.from('lingua-backups').download(path);
  if (error || !data) return null;
  return await data.text();
}

/** Confirms the backup row is really gone, not just "0 rows mutated without error". */
export async function verifyUserBackupDeleted(userId: string): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  try {
    const { data, error } = await sb
      .from('lingua_user_backups')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();
    return !error && !data;
  } catch {
    return false;
  }
}

/**
 * Sprint 5.4: removes the user's cloud backup from both direct-Supabase
 * locations. A missing row/object is treated as success, but a delete that
 * returns no error is not enough: RLS can silently delete 0 rows, so the row
 * is re-read and must be absent before this reports success.
 */
export async function deleteUserBackup(userId: string): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  let ok = true;
  try {
    const { error } = await sb.storage.from('lingua-backups').remove([`${userId}/backup-latest.json`]);
    if (error) ok = false;
  } catch {
    ok = false;
  }
  try {
    const { error } = await sb.from('lingua_user_backups').delete().eq('user_id', userId);
    if (error) ok = false;
  } catch {
    ok = false;
  }
  if (!(await verifyUserBackupDeleted(userId))) ok = false;
  return ok;
}

/**
 * Sprint 7: erases social rows owned by or involving the user. RLS permits
 * deleting own rows and any friendship the user participates in; a trigger on
 * lingua_friendships also clears the counterpart's buddy streak.
 */
export async function deleteSocialData(userId: string): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  let ok = true;
  const results = await Promise.allSettled([
    sb.from('lingua_profiles').delete().eq('user_id', userId),
    sb.from('lingua_friendships').delete().or(`requester_id.eq.${userId},addressee_id.eq.${userId}`),
    sb.from('lingua_challenge_progress').delete().eq('user_id', userId),
    sb.from('lingua_activities').delete().eq('actor_id', userId),
    sb.from('lingua_buddy_streaks').delete().eq('user_id', userId),
    sb.from('lingua_social_seen').delete().eq('user_id', userId),
  ]);
  for (const result of results) {
    if (result.status === 'rejected' || result.value.error) ok = false;
  }
  // RLS can silently delete zero rows; re-read the two user-owned roots.
  const [profile, friendships] = await Promise.all([
    sb.from('lingua_profiles').select('user_id').eq('user_id', userId).maybeSingle(),
    sb.from('lingua_friendships').select('id').or(`requester_id.eq.${userId},addressee_id.eq.${userId}`).limit(1),
  ]);
  if (profile.error || friendships.error) ok = false;
  if (profile.data || (friendships.data && friendships.data.length > 0)) ok = false;
  return ok;
}

/**
 * Client-side 24h keep-alive ("ping-pong") guard so active clients touch
 * Supabase at most once per day without spamming the backend.
 */
/** Clears the client-side keep-alive marker when a user erases their data. */
export function clearSupabaseLocalState(): void {
  try {
    localStorage.removeItem(KEEPALIVE_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

export async function pingSupabaseKeepAlive(force = false): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  try {
    if (!force && typeof localStorage !== 'undefined') {
      const last = Number(localStorage.getItem(KEEPALIVE_STORAGE_KEY) || '0');
      if (Date.now() - last < KEEPALIVE_INTERVAL_MS) {
        return false;
      }
    }
  } catch {
    // Ignore storage read restrictions
  }

  const sb = getSupabaseClient();
  if (!sb) return false;

  try {
    // Lightweight query against keepalive table; falls back cleanly to auth check.
    const { error } = await sb.from('keepalive_ping').select('id').limit(1);
    if (error) {
      await sb.auth.getSession();
    }
    try {
      localStorage.setItem(KEEPALIVE_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage write restrictions
    }
    return true;
  } catch {
    return false;
  }
}
