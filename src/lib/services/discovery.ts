import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';
import { getRedis, type RateLimitDecision } from '@/lib/scale-core';
import { env } from '@/lib/env';
import { getClientIp, hashToken, ipAllowed } from '@/lib/passwordReset';

export function getPublicSupabaseClient(): SupabaseClient | null {
  try {
    return createClient(env.supabaseUrl, env.supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    return null;
  }
}

export async function enforceDiscoveryRateLimit(
  req: NextRequest,
  bucketPrefix: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitDecision> {
  const ipHash = hashToken(getClientIp(req)).slice(0, 24);
  const bucketKey = `${bucketPrefix}:${ipHash}`;
  const redis = getRedis();

  return await redis.rateLimit(bucketKey, limit, windowSeconds, async () => {
    const ok = ipAllowed(bucketKey, limit, windowSeconds * 1000);
    return {
      allowed: ok,
      count: ok ? 1 : limit + 1,
      limit,
      retryAfterSeconds: ok ? 0 : windowSeconds,
    };
  });
}
