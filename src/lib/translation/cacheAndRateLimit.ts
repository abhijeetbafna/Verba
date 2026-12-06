import crypto from "crypto";

interface CacheEntry {
  value: unknown;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry>();
const memoryRateMap = new Map<string, { count: number; resetAt: number }>();

const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const RATE_WINDOW_MS = 1000 * 60 * 60;    // 1 hour
const RATE_LIMIT_MAX = 20;                // 20 translations/hour per anonymous IP

export function hashTranslationKey(payload: string): string {
  return "verba:tr:" + crypto.createHash("sha256").update(payload).digest("hex").slice(0, 24);
}

async function upstashFetch(path: string, body?: unknown): Promise<unknown | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function getCachedTranslation<T>(key: string): Promise<T | null> {
  // 1. Try Upstash Redis if configured
  const redisRes = (await upstashFetch(`/get/${encodeURIComponent(key)}`)) as {
    result?: string | null;
  } | null;
  if (redisRes?.result) {
    try {
      return JSON.parse(redisRes.result) as T;
    } catch {
      // ignore malformed cache
    }
  }

  // 2. In-memory LRU fallback
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value as T;
}

export async function setCachedTranslation(key: string, value: unknown): Promise<void> {
  const serialized = JSON.stringify(value);

  // 1. Store in Upstash Redis if configured (24h TTL)
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    await upstashFetch(`/set/${encodeURIComponent(key)}?EX=86400`, serialized);
  }

  // 2. Store in memory (cap at 500 entries)
  if (memoryCache.size > 500) {
    const firstKey = memoryCache.keys().next().value;
    if (firstKey) memoryCache.delete(firstKey);
  }
  memoryCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

export async function checkRateLimit(ip: string): Promise<{ allowed: boolean; remaining: number }> {
  const rateKey = `verba:rl:${ip}`;

  // 1. Upstash Redis atomic counter if configured
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    const incr = (await upstashFetch(`/incr/${encodeURIComponent(rateKey)}`)) as {
      result?: number;
    } | null;
    if (typeof incr?.result === "number") {
      if (incr.result === 1) {
        await upstashFetch(`/expire/${encodeURIComponent(rateKey)}/3600`);
      }
      return {
        allowed: incr.result <= RATE_LIMIT_MAX,
        remaining: Math.max(0, RATE_LIMIT_MAX - incr.result),
      };
    }
  }

  // 2. In-memory sliding window fallback
  const now = Date.now();
  const record = memoryRateMap.get(rateKey);
  if (!record || now > record.resetAt) {
    memoryRateMap.set(rateKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
  }
  record.count += 1;
  return {
    allowed: record.count <= RATE_LIMIT_MAX,
    remaining: Math.max(0, RATE_LIMIT_MAX - record.count),
  };
}
