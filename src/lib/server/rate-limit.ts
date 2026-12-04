export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  maxEntries?: number;
}

export interface RateLimiter {
  check(key: string, now?: number): RateLimitResult;
  reset(key: string): void;
}

/**
 * Creates a bounded in-memory sliding-window rate limiter keyed by client IP / identifier.
 */
export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const maxEntries = options.maxEntries ?? 10_000;
  const buckets = new Map<string, number[]>();

  function pruneStale(now: number): void {
    const cutoff = now - options.windowMs;
    for (const [key, timestamps] of buckets) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        buckets.delete(key);
      } else {
        buckets.set(key, fresh);
      }
    }
  }

  return {
    check(key: string, now = Date.now()): RateLimitResult {
      if (buckets.size >= maxEntries) {
        pruneStale(now);
        // Evict oldest key if still at capacity
        if (buckets.size >= maxEntries) {
          const oldestKey = buckets.keys().next().value;
          if (oldestKey !== undefined) buckets.delete(oldestKey);
        }
      }

      const cutoff = now - options.windowMs;
      const existing = buckets.get(key) ?? [];
      const recent = existing.filter((ts) => ts > cutoff);

      if (recent.length >= options.maxRequests) {
        buckets.set(key, recent);
        const oldestInWindow = recent[0] ?? now;
        const retryAfterMs = Math.max(1_000, oldestInWindow + options.windowMs - now);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000)
        };
      }

      recent.push(now);
      buckets.set(key, recent);

      return {
        allowed: true,
        remaining: Math.max(0, options.maxRequests - recent.length),
        retryAfterSeconds: 0
      };
    },

    reset(key: string): void {
      buckets.delete(key);
    }
  };
}

/** 5 inquiry submissions per 15 minutes per IP. */
export const inquiryRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5
});

/** 10 auth mutation requests per 15 minutes per IP. */
export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10
});
