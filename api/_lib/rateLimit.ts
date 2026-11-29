import { getServerRedis } from './redis';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter: number;
}

interface MemoryBucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, MemoryBucket>();
const MAX_MEMORY_BUCKETS = 5000;

function checkMemory(key: string, limit: number, windowMs: number, now: number): RateLimitResult {
  if (memoryBuckets.size > MAX_MEMORY_BUCKETS) {
    for (const [bucketKey, bucket] of memoryBuckets) {
      if (bucket.resetAt <= now) memoryBuckets.delete(bucketKey);
    }
  }
  const bucket = memoryBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: 1 <= limit, remaining: Math.max(0, limit - 1), retryAfter: Math.ceil(windowMs / 1000) };
  }
  bucket.count += 1;
  return {
    allowed: bucket.count <= limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
  };
}

/**
 * Fixed-window rate limiter. Redis is shared across serverless instances;
 * the in-process map is a last-resort fallback for local/offline runs.
 */
export async function checkRateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const now = Date.now();
  const redis = getServerRedis();
  if (redis) {
    const redisKey = `lingua:rate:${key}`;
    try {
      const count = await redis.incr(redisKey);
      if (count === 1) await redis.expire(redisKey, Math.ceil(windowMs / 1000));
      const ttl = await redis.ttl(redisKey);
      return {
        allowed: count <= limit,
        remaining: Math.max(0, limit - count),
        retryAfter: ttl > 0 ? ttl : Math.ceil(windowMs / 1000),
      };
    } catch {
      // Redis unavailable: fall through to the local bucket.
    }
  }
  return checkMemory(key, limit, windowMs, now);
}

/** Test-only: clears the in-process fallback state. */
export function resetRateLimitForTests(): void {
  memoryBuckets.clear();
}
