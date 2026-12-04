/**
 * Cost guards for the public chat endpoint: every request spends OpenRouter credit, so a
 * shared or scraped demo URL must not turn into an unbounded bill.
 */

/** Characters kept per message; longer messages are cut (a receptionist chat never needs more). */
export const MAX_MESSAGE_CHARS = 2_000;

/** Upper bound on the reply length sent to the model. */
export const MAX_REPLY_TOKENS = 600;

export interface RateLimiter {
  /** Records a request and returns how many seconds to wait, or 0 when it is allowed. */
  hit(key: string): number;
}

/**
 * Fixed-window limiter kept in memory. On Vercel each function instance has its own copy, so
 * this is a best-effort brake against a single client hammering the demo, not a hard quota.
 */
export function createRateLimiter(limit: number, windowMs: number, now: () => number = Date.now): RateLimiter {
  const windows = new Map<string, { start: number; count: number }>();
  return {
    hit(key) {
      const t = now();
      let window = windows.get(key);
      if (!window || t - window.start >= windowMs) {
        window = { start: t, count: 0 };
        windows.set(key, window);
        // Keep memory bounded: drop expired windows once the map grows
        if (windows.size > 10_000) {
          for (const [k, w] of windows) if (t - w.start >= windowMs) windows.delete(k);
        }
      }
      window.count++;
      return window.count > limit ? Math.ceil((window.start + windowMs - t) / 1000) : 0;
    },
  };
}

/** The client IP as Vercel reports it (first x-forwarded-for hop), or "unknown". */
export function clientKey(headers: Headers): string {
  return headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/** Cut a message to MAX_MESSAGE_CHARS. */
export function clampMessage(content: string): string {
  return content.length > MAX_MESSAGE_CHARS ? content.slice(0, MAX_MESSAGE_CHARS) : content;
}
