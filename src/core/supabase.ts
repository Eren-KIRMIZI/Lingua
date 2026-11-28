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

/**
 * Client-side 24h keep-alive ("ping-pong") guard so active clients touch
 * Supabase at most once per day without spamming the backend.
 */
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
