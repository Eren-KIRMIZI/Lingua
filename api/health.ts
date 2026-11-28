/**
 * Serverless Health & Keep-Alive Endpoint.
 * Reports availability of Supabase and Upstash Redis without exposing secrets.
 */
import { createClient } from '@supabase/supabase-js';
import { Redis } from '@upstash/redis';

interface ReqLike {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (body: unknown) => void;
  setHeader: (name: string, val: string) => void;
}

export default async function handler(req: ReqLike, res: ResLike) {
  res.setHeader('Cache-Control', 'no-store');

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const supabaseKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  const redisUrl = (process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const redisToken = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();

  const status = {
    supabase: { configured: Boolean(supabaseUrl && supabaseKey), reachable: false },
    redis: { configured: Boolean(redisUrl && redisToken), reachable: false },
    ts: new Date().toISOString(),
  };

  if (status.supabase.configured) {
    try {
      const sb = createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await sb.from('keepalive_ping').select('id').limit(1);
      status.supabase.reachable = !error;
    } catch {
      status.supabase.reachable = false;
    }
  }

  if (status.redis.configured) {
    try {
      const redis = new Redis({ url: redisUrl, token: redisToken });
      const pong = await redis.ping();
      status.redis.reachable = pong === 'PONG';
      await redis.set('lingua:keepalive:last', status.ts, { ex: 60 * 60 * 48 });
    } catch {
      status.redis.reachable = false;
    }
  }

  return res.status(200).json(status);
}
