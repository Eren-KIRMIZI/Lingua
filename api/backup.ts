/**
 * Serverless Backup & Fallback Endpoint (Supabase Primary + Upstash Redis Mirror)
 *
 * SECURITY:
 * - Reads secrets strictly from process.env (never VITE_ prefixed in client bundles).
 * - Supabase data operations use an anon, user-scoped client: the caller's JWT is
 *   forwarded so RLS (including the DELETE policy) is enforced in the database.
 * - Redis is used only as a short-lived mirror / fallback queue and is cleared
 *   on DELETE so "erase all data" is not contradicted by a hidden second copy.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getServerRedis } from './_lib/redis';
import { checkRateLimit } from './_lib/rateLimit';

interface ReqLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (body: unknown) => void;
  setHeader: (name: string, val: string) => void;
}

interface AuthenticatedUser {
  id: string;
  token: string;
}

const REDIS_BACKUP_TTL_SEC = 60 * 60 * 24 * 30; // 30 days
const MAX_BACKUP_BODY_BYTES = 4 * 1024 * 1024;
const SUPPORTED_BACKUP_VERSIONS = new Set([1, 2]);
const RATE_WINDOW_MS = 15 * 60 * 1000;
const IP_RATE_LIMIT = 60;
const USER_RATE_LIMIT = 120;
const DELETE_WINDOW_MS = 60 * 60 * 1000;
const DELETE_RATE_LIMIT = 10;

function readHeader(req: ReqLike, name: string): string {
  const raw = req.headers[name.toLowerCase()] ?? req.headers[name];
  if (Array.isArray(raw)) return raw[0] ?? '';
  return raw ?? '';
}

function clientIp(req: ReqLike): string {
  const forwarded = readHeader(req, 'x-forwarded-for').split(',')[0]?.trim();
  return forwarded || readHeader(req, 'x-real-ip').trim() || 'unknown';
}

function supabaseUrl(): string {
  return (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
}

/** Anon key is public by design; prefer the server-only alias when available. */
function anonKey(): string {
  return (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
}

function getAnonClient(): SupabaseClient | null {
  const url = supabaseUrl();
  const key = anonKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/** Every data query is made with the caller's JWT so RLS cannot be bypassed. */
function getUserClient(token: string): SupabaseClient | null {
  const url = supabaseUrl();
  const key = anonKey();
  if (!url || !key || !token) return null;
  return createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

async function authenticateUser(req: ReqLike): Promise<AuthenticatedUser | null> {
  const auth = readHeader(req, 'authorization');
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;

  const sb = getAnonClient();
  if (!sb) return null;
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, token };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isValidBackupPayload(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return value.app === 'lingua'
    && typeof value.version === 'number'
    && SUPPORTED_BACKUP_VERSIONS.has(value.version)
    && Array.isArray(value.words)
    && Array.isArray(value.collections)
    && Array.isArray(value.reviewLogs)
    && Array.isArray(value.sessions)
    && isRecord(value.settings);
}

function parseBackupRequest(req: ReqLike): { payload?: Record<string, unknown>; status?: number; error?: string } {
  let raw: string;
  if (typeof req.body === 'string') raw = req.body;
  else if (isRecord(req.body)) raw = JSON.stringify(req.body);
  else return { status: 400, error: 'Invalid backup payload' };

  if (new TextEncoder().encode(raw).length > MAX_BACKUP_BODY_BYTES) {
    return { status: 413, error: 'Backup payload too large' };
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return { status: 400, error: 'Malformed JSON body' };
  }

  const payload = isRecord(body) ? body.payload : null;
  if (!isValidBackupPayload(payload)) {
    return { status: 400, error: 'Invalid backup payload' };
  }
  return { payload: payload as Record<string, unknown> };
}

export default async function handler(req: ReqLike, res: ResLike) {
  res.setHeader('Cache-Control', 'no-store');

  const method = (req.method ?? 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'POST' && method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Pre-auth bucket limits token-guessing attempts from a single source.
  const ipLimit = await checkRateLimit(`ip:${clientIp(req)}`, IP_RATE_LIMIT, RATE_WINDOW_MS);
  if (!ipLimit.allowed) {
    res.setHeader('Retry-After', String(ipLimit.retryAfter));
    return res.status(429).json({ error: 'Too many requests' });
  }

  if (!supabaseUrl() || !anonKey()) {
    return res.status(503).json({ error: 'Supabase is not configured' });
  }

  const auth = await authenticateUser(req);
  if (!auth) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userLimit = await checkRateLimit(`user:${auth.id}`, USER_RATE_LIMIT, RATE_WINDOW_MS);
  if (!userLimit.allowed) {
    res.setHeader('Retry-After', String(userLimit.retryAfter));
    return res.status(429).json({ error: 'Too many requests' });
  }

  const sb = getUserClient(auth.token);
  if (!sb) {
    return res.status(503).json({ error: 'Could not create a user-scoped Supabase client' });
  }

  const redis = getServerRedis();
  const userId = auth.id;
  const redisKey = `lingua:backup:${userId}`;
  const fallbackQueueKey = 'lingua:fallback:pending';
  const storagePath = `${userId}/backup-latest.json`;

  if (method === 'GET') {
    // 1. Try Supabase Primary (RLS-scoped to the authenticated user)
    try {
      const { data, error } = await sb
        .from('lingua_user_backups')
        .select('payload, updated_at')
        .eq('user_id', userId)
        .maybeSingle();

      if (!error && data?.payload) {
        return res.status(200).json({
          source: 'supabase',
          updatedAt: data.updated_at,
          payload: data.payload,
        });
      }
    } catch {
      // Fall through to the Redis fallback below.
    }

    // 2. Fallback: Upstash Redis hot cache / disaster-recovery snapshot
    if (redis) {
      try {
        const cached = await redis.get<{ payload: unknown; updatedAt: string }>(redisKey);
        if (cached?.payload && isValidBackupPayload(cached.payload)) {
          return res.status(200).json({
            source: 'upstash-redis',
            fallback: true,
            updatedAt: cached.updatedAt,
            payload: cached.payload,
          });
        }
      } catch {
        // Both backends unreachable.
      }
    }

    return res.status(404).json({ error: 'No cloud backup found' });
  }

  if (method === 'POST') {
    const parsed = parseBackupRequest(req);
    if (parsed.status) return res.status(parsed.status).json({ error: parsed.error });
    const payload = parsed.payload!;

    const wordsCount = Array.isArray(payload.words) ? payload.words.length : 0;
    const updatedAt = new Date().toISOString();

    let supabaseOk = false;
    let redisOk = false;

    // 1. Write to Supabase Primary
    try {
      const { error } = await sb.from('lingua_user_backups').upsert(
        {
          user_id: userId,
          payload,
          words_count: wordsCount,
          updated_at: updatedAt,
        },
        { onConflict: 'user_id' },
      );
      supabaseOk = !error;
    } catch {
      supabaseOk = false;
    }

    // 2. Mirror / emergency fallback to Upstash Redis
    if (redis) {
      try {
        await redis.set(
          redisKey,
          { payload, updatedAt, wordsCount, needsSupabaseSync: !supabaseOk },
          { ex: REDIS_BACKUP_TTL_SEC },
        );
        if (!supabaseOk) await redis.sadd(fallbackQueueKey, userId);
        else await redis.srem(fallbackQueueKey, userId);
        redisOk = true;
      } catch {
        redisOk = false;
      }
    }

    if (!supabaseOk && !redisOk) {
      return res.status(503).json({ error: 'Cloud storage backends unavailable' });
    }

    return res.status(200).json({
      ok: true,
      supabaseOk,
      redisOk,
      fallbackOnly: !supabaseOk && redisOk,
      updatedAt,
    });
  }

  // method === 'DELETE': remove every cloud-side copy before the local store is reset.
  // Deletion is deliberately stricter: it is destructive and must not be spammed.
  const deleteLimit = await checkRateLimit(`delete:${userId}`, DELETE_RATE_LIMIT, DELETE_WINDOW_MS);
  if (!deleteLimit.allowed) {
    res.setHeader('Retry-After', String(deleteLimit.retryAfter));
    return res.status(429).json({ error: 'Too many delete requests' });
  }

  let supabaseDeleted = false;
  let storageRemoved = false;
  try {
    const { error } = await sb.from('lingua_user_backups').delete().eq('user_id', userId);
    if (!error) {
      // A missing RLS DELETE policy returns success while deleting 0 rows.
      // Verify the row is actually gone instead of trusting the mutation result.
      const { data, error: verifyError } = await sb
        .from('lingua_user_backups')
        .select('user_id')
        .eq('user_id', userId)
        .maybeSingle();
      supabaseDeleted = !verifyError && !data;
    }
  } catch {
    supabaseDeleted = false;
  }

  try {
    const { error } = await sb.storage.from('lingua-backups').remove([storagePath]);
    storageRemoved = !error;
  } catch {
    storageRemoved = false;
  }

  let redisDeleted = true;
  if (redis) {
    try {
      await redis.del(redisKey);
      await redis.srem(fallbackQueueKey, userId);
    } catch {
      redisDeleted = false;
    }
  }

  if (!supabaseDeleted || !storageRemoved || !redisDeleted) {
    return res.status(503).json({
      error: 'Cloud deletion could not be verified',
      supabaseDeleted,
      storageRemoved,
      redisDeleted,
    });
  }

  return res.status(200).json({
    ok: true,
    supabaseDeleted,
    storageRemoved,
    redisDeleted,
  });
}
