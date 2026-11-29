import test from 'node:test';
import assert from 'node:assert/strict';
import { checkRateLimit, resetRateLimitForTests } from '../api/_lib/rateLimit';

const envKeys = ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'] as const;

async function withoutRedis(run: () => Promise<void>) {
  const saved = new Map(envKeys.map((key) => [key, process.env[key]]));
  for (const key of envKeys) delete process.env[key];
  resetRateLimitForTests();
  try {
    await run();
  } finally {
    for (const key of envKeys) {
      const value = saved.get(key);
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetRateLimitForTests();
  }
}

test('fixed window allows up to the limit and reports a retry delay', async () => {
  await withoutRedis(async () => {
    const key = `unit-${Date.now()}-a`;
    const first = await checkRateLimit(key, 2, 60_000);
    assert.equal(first.allowed, true);
    assert.equal(first.remaining, 1);
    const second = await checkRateLimit(key, 2, 60_000);
    assert.equal(second.allowed, true);
    assert.equal(second.remaining, 0);
    const rejected = await checkRateLimit(key, 2, 60_000);
    assert.equal(rejected.allowed, false);
    assert.ok(rejected.retryAfter >= 1, 'clients must receive a Retry-After value');
  });
});

test('an expired window starts over without leaking older counts', async () => {
  await withoutRedis(async () => {
    const key = `unit-${Date.now()}-b`;
    assert.equal((await checkRateLimit(key, 1, 15)).allowed, true);
    assert.equal((await checkRateLimit(key, 1, 15)).allowed, false);
    await new Promise((resolve) => setTimeout(resolve, 30));
    assert.equal((await checkRateLimit(key, 1, 1000)).allowed, true);
  });
});

test('separate identifiers do not share a bucket', async () => {
  await withoutRedis(async () => {
    const id = Date.now();
    assert.equal((await checkRateLimit(`user-${id}-1`, 1, 60_000)).allowed, true);
    assert.equal((await checkRateLimit(`user-${id}-2`, 1, 60_000)).allowed, true);
  });
});
