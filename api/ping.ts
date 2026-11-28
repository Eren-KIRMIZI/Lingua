import { createClient } from '@supabase/supabase-js';
import { getServerRedis } from './_lib/redis';

interface MinimalRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
}

interface MinimalResponse {
  status: (code: number) => MinimalResponse;
  json: (body: unknown) => void;
}

/**
 * 24-hour keep-alive ("ping-pong") endpoint for cron schedulers.
 * Prevents free-tier Supabase and Upstash Redis instances from pausing after
 * 7 days of inactivity without storing any secrets in client code.
 */
export default async function handler(req: MinimalRequest, res: MinimalResponse) {
  if (req.method && req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const expectedSecret = process.env.PING_SECRET?.trim();
  if (expectedSecret) {
    const auth = req.headers.authorization;
    const headerVal = Array.isArray(auth) ? auth[0] : auth;
    if (headerVal !== `Bearer ${expectedSecret}`) {
      res.status(401).json({ ok: false, error: 'Unauthorized' });
      return;
    }
  }

  const timestamp = new Date().toISOString();
  let supabaseOk = false;
  let redisOk = false;

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const supabaseKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (supabaseUrl && supabaseKey) {
    try {
      const sb = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
      const { error } = await sb.from('keepalive_ping').select('id').limit(1);
      if (!error) {
        supabaseOk = true;
      } else {
        const { error: authErr } = await sb.auth.getSession();
        supabaseOk = !authErr;
      }
    } catch {
      supabaseOk = false;
    }
  }

  const redis = getServerRedis();
  if (redis) {
    try {
      await redis.set('lingua:keepalive:last', timestamp, { ex: 60 * 60 * 48 });
      const pong = await redis.ping();
      redisOk = pong === 'PONG';
    } catch {
      redisOk = false;
    }
  }

  res.status(200).json({
    ok: true,
    service: 'lingua',
    pong: timestamp,
    supabase: supabaseOk,
    redis: redisOk,
  });
}
