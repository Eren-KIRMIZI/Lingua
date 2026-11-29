import { isBackupFile, type BackupFile } from './backup';
import { isSupabaseConfigured } from './env';
import { useStore } from './store';
import {
  clearSupabaseLocalState,
  deleteSocialData,
  deleteUserBackup,
  downloadUserBackup,
  getCurrentSession,
  getSupabaseClient,
  signOut,
  uploadUserBackup,
} from './supabase';

const PENDING_BACKUP_KEY = 'lingua-pending-cloud-backup';
const LAST_SYNC_KEY = 'lingua-last-cloud-sync';

const isTr = (): boolean => useStore.getState().settings.uiLang === 'tr';

export interface CloudSyncResult {
  ok: boolean;
  provider: 'api-dual' | 'supabase-db' | 'supabase-storage' | 'queued-local' | 'none';
  fallbackUsed?: boolean;
  updatedAt?: string;
  error?: string;
}

export interface CloudHealthStatus {
  supabaseConfigured: boolean;
  redisFallbackAvailable: boolean;
  lastSyncAt: number | null;
  hasPendingQueue: boolean;
}

export function getLastCloudSyncAt(): number | null {
  try {
    const raw = localStorage.getItem(LAST_SYNC_KEY);
    return raw ? Number(raw) || null : null;
  } catch {
    return null;
  }
}

export function hasPendingCloudBackup(): boolean {
  try {
    return Boolean(localStorage.getItem(PENDING_BACKUP_KEY));
  } catch {
    return false;
  }
}

/** Returns false on quota/serialization failure so callers cannot claim a queue write. */
export function savePendingBackup(backup: BackupFile): boolean {
  try {
    localStorage.setItem(PENDING_BACKUP_KEY, JSON.stringify(backup));
    return true;
  } catch {
    return false;
  }
}

function clearPendingBackup(): void {
  try {
    localStorage.removeItem(PENDING_BACKUP_KEY);
    localStorage.setItem(LAST_SYNC_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors
  }
}

export async function checkCloudHealth(): Promise<CloudHealthStatus> {
  const base: CloudHealthStatus = {
    supabaseConfigured: isSupabaseConfigured(),
    redisFallbackAvailable: false,
    lastSyncAt: getLastCloudSyncAt(),
    hasPendingQueue: hasPendingCloudBackup(),
  };

  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (res.ok) {
      const data = (await res.json()) as {
        supabase?: { configured?: boolean; reachable?: boolean };
        redis?: { configured?: boolean; reachable?: boolean };
      };
      if (data.supabase?.configured) base.supabaseConfigured = true;
      base.redisFallbackAvailable = Boolean(data.redis?.configured && data.redis?.reachable);
    }
  } catch {
    // Static / Capacitor build without serverless API route
  }

  return base;
}

/**
 * Uploads backup with 3-tier fallback:
 * 1) Serverless `/api/backup` (writes Supabase Primary + Upstash Redis Mirror)
 * 2) Direct Supabase `lingua_user_backups` table or `lingua-backups` Storage bucket
 * 3) Local `lingua-pending-cloud-backup` retry queue if offline/unavailable
 */
export async function pushCloudBackup(backup: BackupFile): Promise<CloudSyncResult> {
  const session = await getCurrentSession();
  if (!session) {
    return { ok: false, provider: 'none', error: 'Not signed in' };
  }

  // Tier 1: Dual-write Serverless Endpoint (Supabase + Upstash Redis Fallback)
  try {
    const res = await fetch('/api/backup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ payload: backup }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        fallbackOnly?: boolean;
        updatedAt?: string;
      };
      clearPendingBackup();
      return {
        ok: true,
        provider: 'api-dual',
        fallbackUsed: Boolean(data.fallbackOnly),
        updatedAt: data.updatedAt,
      };
    }
  } catch {
    // Fall through to direct Supabase client
  }

  // Tier 2A: Direct Supabase DB table
  const sb = getSupabaseClient();
  if (sb) {
    try {
      const updatedAt = new Date().toISOString();
      const { error } = await sb.from('lingua_user_backups').upsert(
        {
          user_id: session.user.id,
          payload: backup,
          words_count: backup.words.length,
          updated_at: updatedAt,
        },
        { onConflict: 'user_id' },
      );
      if (!error) {
        clearPendingBackup();
        return { ok: true, provider: 'supabase-db', updatedAt };
      }
    } catch {
      // Fall through to Storage bucket
    }

    // Tier 2B: Direct Supabase Storage Bucket
    try {
      const ok = await uploadUserBackup(session.user.id, JSON.stringify(backup));
      if (ok) {
        clearPendingBackup();
        return { ok: true, provider: 'supabase-storage', fallbackUsed: true };
      }
    } catch {
      // Fall through to local retry queue
    }
  }

  // Tier 3: Offline / Outage Local Fallback Queue. A quota failure must be
  // visible: otherwise the UI reports a saved backup that does not exist.
  if (!savePendingBackup(backup)) {
    return {
      ok: false,
      provider: 'none',
      fallbackUsed: true,
      error: isTr()
        ? 'Yerel yedek kuyruğu dolu; yedek kaydedilemedi. Ayarlar → Veri Yönetimi → JSON yedeği indir ile elle yedek alın.'
        : 'Local backup queue is full; the backup was not saved. Export a JSON backup manually from Settings → Data Management.',
    };
  }
  return {
    ok: false,
    provider: 'queued-local',
    fallbackUsed: true,
    error: 'Saved locally to retry queue',
  };
}

/**
 * Restores backup with fallback order:
 * 1) Serverless `/api/backup` (Supabase Primary -> Upstash Redis Hot Fallback)
 * 2) Direct Supabase DB table -> Storage Bucket
 */
export async function pullCloudBackup(): Promise<{
  backup: BackupFile | null;
  source: 'supabase' | 'upstash-redis' | 'supabase-storage' | null;
  updatedAt?: string;
}> {
  const session = await getCurrentSession();
  if (!session) return { backup: null, source: null };

  // 1) Try Serverless Endpoint (checks Supabase, falls back to Upstash Redis)
  try {
    const res = await fetch('/api/backup', {
      method: 'GET',
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        source?: 'supabase' | 'upstash-redis';
        updatedAt?: string;
        payload?: BackupFile;
      };
      if (isBackupFile(data.payload)) {
        return {
          backup: data.payload,
          source: data.source ?? 'supabase',
          updatedAt: data.updatedAt,
        };
      }
    }
  } catch {
    // Fall through to direct Supabase client
  }

  // 2) Try Direct Supabase DB Table
  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('lingua_user_backups')
        .select('payload, updated_at')
        .eq('user_id', session.user.id)
        .maybeSingle();
      if (!error && data && isBackupFile(data.payload)) {
        return {
          backup: data.payload,
          source: 'supabase',
          updatedAt: data.updated_at as string | undefined,
        };
      }
    } catch {
      // Fall through to Storage
    }

    // 3) Try Supabase Storage Bucket
    try {
      const raw = await downloadUserBackup(session.user.id);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isBackupFile(parsed)) {
          return { backup: parsed, source: 'supabase-storage' };
        }
      }
    } catch {
      return { backup: null, source: null };
    }
  }

  return { backup: null, source: null };
}

/**
 * Attempts to flush any queued offline backup once a session and network are available.
 */
export async function flushPendingCloudBackup(): Promise<boolean> {
  try {
    const raw = localStorage.getItem(PENDING_BACKUP_KEY);
    if (!raw) return false;
    const parsed: unknown = JSON.parse(raw);
    if (!isBackupFile(parsed)) return false;
    const res = await pushCloudBackup(parsed);
    return res.ok;
  } catch {
    return false;
  }
}

export type CloudDeleteProblem =
  | 'local-queue'
  | 'api-405'
  | 'api-failed'
  | 'api-response-invalid'
  | 'supabase-unverified'
  | 'social-unverified'
  | 'signout-failed';

export interface CloudDeleteResult {
  localCleared: boolean;
  remoteDeleted: boolean;
  hadAccount: boolean;
  /** Stable codes for the UI to render; non-empty means a copy may remain. */
  problems: CloudDeleteProblem[];
}

/**
 * Sprint 5.4: erases cloud-side and queued copies before the local store is
 * reset, so a later retry cannot resurrect deleted data. Every transport is
 * isolated, but a failed/non-2xx API response is no longer treated as success:
 * the Redis mirror can only be cleared through `/api/backup`.
 */
export async function deleteAllCloudData(): Promise<CloudDeleteResult> {
  const problems: CloudDeleteProblem[] = [];
  let localCleared = true;
  try {
    localStorage.removeItem(PENDING_BACKUP_KEY);
    localStorage.removeItem(LAST_SYNC_KEY);
  } catch {
    localCleared = false;
    problems.push('local-queue');
  }
  clearSupabaseLocalState();

  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return { localCleared, remoteDeleted: true, hadAccount: false, problems };
  }

  try {
    const res = await fetch('/api/backup', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (res.ok) {
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (data.ok === false) problems.push('api-response-invalid');
    } else if (res.status === 405) {
      problems.push('api-405');
    } else if (res.status !== 404) {
      // 404 means this build has no serverless route; there is no Redis mirror to clear.
      problems.push('api-failed');
    }
  } catch {
    // Offline / Capacitor build without a serverless route: direct Supabase cleanup still runs.
  }

  if (!(await deleteUserBackup(session.user.id))) {
    problems.push('supabase-unverified');
  }
  if (!(await deleteSocialData(session.user.id))) {
    problems.push('social-unverified');
  }

  try {
    await signOut();
  } catch {
    problems.push('signout-failed');
  }

  return {
    localCleared,
    remoteDeleted: problems.length === 0,
    hadAccount: true,
    problems,
  };
}
