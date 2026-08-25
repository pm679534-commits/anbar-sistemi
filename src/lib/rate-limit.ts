import { NextRequest } from 'next/server';

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

// In-memory store for rate limiting (works for single instance)
// For multi-instance deployments, use Redis/Supabase
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(config: RateLimitConfig) {
  return function checkRateLimit(req: NextRequest, identifier?: string): { success: boolean; remaining: number; resetAt: number } {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
               req.headers.get('x-real-ip') ||
               'unknown';
    const key = `${identifier || ip}:${req.nextUrl.pathname}`;
    const now = Date.now();

    const record = rateLimitStore.get(key);

    if (!record || record.resetAt < now) {
      // New window
      const resetAt = now + config.windowMs;
      rateLimitStore.set(key, { count: 1, resetAt });
      return { success: true, remaining: config.maxRequests - 1, resetAt };
    }

    if (record.count >= config.maxRequests) {
      return { success: false, remaining: 0, resetAt: record.resetAt };
    }

    record.count++;
    return { success: true, remaining: config.maxRequests - record.count, resetAt: record.resetAt };
  };
}

// Cleanup old entries periodically (call in a background job or cron)
export function cleanupRateLimitStore() {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (value.resetAt < now) {
      rateLimitStore.delete(key);
    }
  }
}

// Pre-configured limiters
export const authRateLimit = rateLimit({
  maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '10'),
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 min
});

export const exportRateLimit = rateLimit({
  maxRequests: 20,
  windowMs: 3600000, // 1 hour
});

export const apiRateLimit = rateLimit({
  maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
});
