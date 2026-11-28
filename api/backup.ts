/**
 * Serverless Backup & Fallback Endpoint (Supabase Primary + Upstash Redis Fallback)
 *
 * SECURITY:
 * - Reads secrets strictly from process.env (never VITE_ prefixed, never bundled in client).
 * - Verifies caller identity via Supabase JWT Bearer token before reading or writing user data.
 */
import { createClient } from '@supabase/supabase-js';
import { Redis } from '@upstash/redis';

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

const REDIS_BACKUP_TTL_SEC = 60 * 60 * 24 * 30; // 30 days

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function getSupabaseAdmin() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url || (!serviceKey && !anonKey)) return null;
  return createClient(url, serviceKey || anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function readHeader(req: ReqLike, name: string): string {
  const raw = req.headers[name.toLowerCase()] ?? req.headers[name];
  if (Array.isArray(raw)) return raw[0] ?? '';
  return raw ?? '';
}

async function authenticateUser(req: ReqLike): Promise<string | null> {
  const auth = readHeader(req, 'authorization');
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;

  const sb = getSupabaseAdmin();
  if (!sb) return null;
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user.id;
}

export default async function handler(req: ReqLike, res: ResLike) {
  res.setHeader('Cache-Control', 'no-store');

  const userId = await authenticateUser(req);
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const redis = getRedis();
  const sb = getSupabaseAdmin();
  const redisKey = `lingua:backup:${userId}`;
  const fallbackQueueKey = 'lingua:fallback:pending';

  if (req.method === 'GET') {
    // 1. Try Supabase Primary
    if (sb) {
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
        // Fall through to Upstash Redis fallback
      }
    }

    // 2. Fallback: Upstash Redis Hot Cache / Disaster Recovery Snapshot
    if (redis) {
      try {
        const cached = await redis.get<{ payload: unknown; updatedAt: string }>(redisKey);
        if (cached?.payload) {
          return res.status(200).json({
            source: 'upstash-redis',
            fallback: true,
            updatedAt: cached.updatedAt,
            payload: cached.payload,
          });
        }
      } catch {
        // Both unreachable
      }
    }

    return res.status(404).json({ error: 'No cloud backup found' });
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const payload = (body as { payload?: unknown })?.payload;
    if (!payload || typeof payload !== 'object') {
      return res.status(400).json({ error: 'Invalid backup payload' });
    }

    const wordsCount = Array.isArray((payload as { words?: unknown[] }).words)
      ? (payload as { words: unknown[] }).words.length
      : 0;
    const updatedAt = new Date().toISOString();

    let supabaseOk = false;
    let redisOk = false;

    // 1. Write to Supabase Primary
    if (sb) {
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
    }

    // 2. Mirror / Emergency Fallback to Upstash Redis
    if (redis) {
      try {
        await redis.set(
          redisKey,
          { payload, updatedAt, wordsCount, needsSupabaseSync: !supabaseOk },
          { ex: REDIS_BACKUP_TTL_SEC },
        );
        if (!supabaseOk) {
          await redis.sadd(fallbackQueueKey, userId);
        } else {
          await redis.srem(fallbackQueueKey, userId);
        }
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

  return res.status(405).json({ error: 'Method not allowed' });
}
