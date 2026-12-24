interface RateBucket {
  timestamps: number[];
}

const buckets = new Map<string, RateBucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Sliding-window in-memory rate limiter for single-instance/dev deployments.
 * For multi-region serverless production, back this with Upstash Redis or Supabase RPC.
 */
export function checkRateLimit(
  key: string,
  limit = 10,
  windowMs = 10 * 60 * 1000
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const current = buckets.get(key) ?? { timestamps: [] };
  const recent = current.timestamps.filter((t) => t > cutoff);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, { timestamps: recent });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });

  // Periodically prune stale keys to keep memory bounded
  if (buckets.size > 2000) {
    for (const [k, v] of buckets.entries()) {
      const alive = v.timestamps.filter((t) => t > cutoff);
      if (alive.length === 0) buckets.delete(k);
      else buckets.set(k, { timestamps: alive });
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - recent.length),
    retryAfterSeconds: 0,
  };
}
