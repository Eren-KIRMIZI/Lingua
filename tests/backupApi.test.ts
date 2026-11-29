import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/backup';

interface FakeRes {
  code: number | null;
  body: unknown;
  status: (code: number) => FakeRes;
  json: (body: unknown) => void;
  setHeader: (name: string, val: string) => void;
  headers: Record<string, string>;
}

function makeRes(): FakeRes {
  const res: FakeRes = {
    code: null,
    body: null,
    headers: {},
    status(code: number) { this.code = code; return this; },
    json(body: unknown) { this.body = body; return this; },
    setHeader(name: string, val: string) { this.headers[name] = val; },
  };
  return res;
}

const envKeys = ['SUPABASE_URL', 'VITE_SUPABASE_URL', 'SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY',
  'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'] as const;

async function withBackupEnv(run: () => Promise<void>) {
  const saved = new Map(envKeys.map((key) => [key, process.env[key]]));
  for (const key of envKeys) delete process.env[key];
  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY = 'public-anon-key';
  try {
    await run();
  } finally {
    for (const key of envKeys) {
      const value = saved.get(key);
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test('unsupported methods receive an explicit 405', async () => {
  await withBackupEnv(async () => {
    const res = makeRes();
    await handler({ method: 'PATCH', headers: {} }, res);
    assert.equal(res.code, 405);
    assert.deepEqual(res.body, { error: 'Method not allowed' });
  });
});

test('DELETE is a supported method and requires a bearer session', async () => {
  await withBackupEnv(async () => {
    const res = makeRes();
    await handler({ method: 'DELETE', headers: {} }, res);
    assert.equal(res.code, 401, 'DELETE must never fall through to the 405 branch');
    assert.deepEqual(res.body, { error: 'Unauthorized' });
  });
});

test('responses are never cached', async () => {
  await withBackupEnv(async () => {
    const res = makeRes();
    await handler({ method: 'DELETE', headers: {} }, res);
    assert.equal(res.headers['Cache-Control'], 'no-store');
  });
});
