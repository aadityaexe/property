import { NextRequest } from "next/server";

interface RateLimitRecord {
  count: number;
  lastReset: number;
}

// In-memory store prevents expensive DB calls per request
const memoryStore = new Map<string, RateLimitRecord>();

// Clear stale entries periodically to prevent memory leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of Array.from(memoryStore.entries())) {
      if (now - record.lastReset > 15 * 60 * 1000) {
        memoryStore.delete(ip);
      }
    }
  }, 15 * 60 * 1000);
}

export async function rateLimit(
  req: NextRequest, 
  limit: number, 
  windowMs: number
): Promise<{ success: boolean; headers: Headers }> {
  const headers = new Headers();
  headers.set('X-RateLimit-Limit', limit.toString());

  if (process.env.NODE_ENV === "development") {
    headers.set('X-RateLimit-Remaining', limit.toString());
    return { success: true, headers };
  }

  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "127.0.0.1";
  const now = Date.now();
  
  let record = memoryStore.get(ip);

  if (!record) {
    record = { count: 1, lastReset: now };
    memoryStore.set(ip, record);
    headers.set('X-RateLimit-Remaining', (limit - 1).toString());
    return { success: true, headers };
  }

  // Reset if window has passed
  if (now - record.lastReset > windowMs) {
    record.count = 1;
    record.lastReset = now;
    headers.set('X-RateLimit-Remaining', (limit - 1).toString());
    return { success: true, headers };
  }

  record.count += 1;
  const remaining = Math.max(0, limit - record.count);
  headers.set('X-RateLimit-Remaining', remaining.toString());

  if (record.count > limit) {
    const retryAfterSeconds = Math.ceil((windowMs - (now - record.lastReset)) / 1000);
    headers.set('Retry-After', retryAfterSeconds.toString());
    return { success: false, headers };
  }

  return { success: true, headers };
}

export async function applySlowDown(req: NextRequest, threshold: number = 3, delayMs: number = 500): Promise<void> {
  if (process.env.NODE_ENV === "development") return;
  const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
  const record = memoryStore.get(ip);
  if (record && record.count > threshold) {
    // Add artificial delay to mitigate brute force pacing
    await new Promise(resolve => setTimeout(resolve, delayMs * (record.count - threshold)));
  }
}
