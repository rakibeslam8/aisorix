// Small in-memory sliding-window rate limiter for public endpoints (best effort: each running
// instance keeps its own counters, which is enough to stop a script hammering one endpoint).

export interface RateLimiter {
  /** true when this request is allowed (and counted) */
  allow(key: string, now?: number): boolean;
}

export function createRateLimiter(max: number, windowMs: number, maxKeys = 5000): RateLimiter {
  const hits = new Map<string, number[]>();
  return {
    allow(key: string, now: number = Date.now()): boolean {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= max) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      // keep memory bounded: drop the oldest keys once the table is large
      if (hits.size > maxKeys) {
        for (const k of hits.keys()) {
          hits.delete(k);
          if (hits.size <= maxKeys * 0.8) break;
        }
      }
      return true;
    },
  };
}

/** Client address from the usual proxy headers; "unknown" when none is present. */
export function clientIp(headers: Headers): string {
  return headers.get("cf-connecting-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
