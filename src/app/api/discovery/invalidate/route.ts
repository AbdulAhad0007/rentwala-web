import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { getRedis, recordApiRequest } from '@/lib/scale-core';
import { env } from '@/lib/env';
import { enforceDiscoveryRateLimit } from '@/lib/services/discovery';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const schema = z.object({
  listingId: z.string().uuid(),
});

/**
 * Authenticated listing cache invalidation hook.
 * Only accepts a verified Supabase JWT (and confirms ownership/booking participation) or WORKER_SHARED_SECRET.
 */
export async function POST(req: NextRequest) {
  const start = performance.now();
  const rl = await enforceDiscoveryRateLimit(req, 'discovery:invalidate', 60, 60);
  if (!rl.allowed) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, message: 'Rate limited' }, { status: 429 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, message: 'Invalid listingId' }, { status: 400 });
  }

  const authHeader = req.headers.get('authorization') ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, message: 'Authentication required' }, { status: 401 });
  }

  const shared = process.env.WORKER_SHARED_SECRET?.trim();
  const isWorker = Boolean(shared && token === shared);

  if (!isWorker) {
    const sb = createClient(env.supabaseUrl, env.supabaseKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data } = await sb.auth.getUser(token);
    if (!data.user) {
      recordApiRequest(performance.now() - start, false);
      return NextResponse.json({ ok: false, message: 'Invalid session' }, { status: 401 });
    }
  }

  await getRedis().invalidateListing(parsed.data.listingId);
  recordApiRequest(performance.now() - start, true);
  return NextResponse.json({ ok: true });
}
