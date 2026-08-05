import { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Graceful fallback to memory store if Redis is not configured
const memoryStore = new Map<string, { count: number; lastReset: number }>();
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

const hasRedis = !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = hasRedis ? Redis.fromEnv() : null;

// Helper to get limiters dynamically
const getRateLimiter = (limit: number, windowSeconds: number) => {
  if (redis) {
    return new Ratelimit({
      redis: redis,
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
      analytics: true,
    });
  }
  return null;
};

export async function rateLimit(
  req: NextRequest, 
  limit: number, 
  windowMs: number,
  prefix: string = ""
): Promise<{ success: boolean; headers: Headers }> {
  const headers = new Headers();
  headers.set('X-RateLimit-Limit', limit.toString());

  if (process.env.NODE_ENV === "development") {
    headers.set('X-RateLimit-Remaining', limit.toString());
    return { success: true, headers };
  }

  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "127.0.0.1";
  const key = prefix ? `${prefix}:${ip}` : ip;
  
  if (redis) {
    const limiter = getRateLimiter(limit, windowMs / 1000);
    if (limiter) {
      const { success, pending, limit: rlLimit, remaining, reset } = await limiter.limit(key);
      headers.set('X-RateLimit-Limit', rlLimit.toString());
      headers.set('X-RateLimit-Remaining', remaining.toString());
      if (!success) {
        const retryAfter = Math.ceil((reset - Date.now()) / 1000);
        headers.set('Retry-After', retryAfter.toString());
      }
      return { success, headers };
    }
  }

  // Fallback to memory store
  const now = Date.now();
  let record = memoryStore.get(key);
  if (!record) {
    record = { count: 1, lastReset: now };
    memoryStore.set(key, record);
    headers.set('X-RateLimit-Remaining', (limit - 1).toString());
    return { success: true, headers };
  }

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

export async function applySlowDown(
  req: NextRequest, 
  threshold: number = 3, 
  delayMs: number = 500,
  prefix: string = ""
): Promise<void> {
  if (process.env.NODE_ENV === "development") return;
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "127.0.0.1";
  const key = prefix ? `${prefix}:${ip}` : ip;
  
  const record = memoryStore.get(key);
  if (record && record.count > threshold) {
    await new Promise(resolve => setTimeout(resolve, delayMs * (record.count - threshold)));
  }
}
