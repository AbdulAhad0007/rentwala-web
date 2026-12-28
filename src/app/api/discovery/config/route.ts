import { NextResponse, type NextRequest } from 'next/server';
import { getPublicConfigCached, recordApiRequest } from '@/lib/scale-core';
import { enforceDiscoveryRateLimit, getPublicSupabaseClient } from '@/lib/services/discovery';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const start = performance.now();
  const rl = await enforceDiscoveryRateLimit(req, 'discovery:config', 120, 60);
  if (!rl.allowed) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, message: 'Rate limited' }, { status: 429 });
  }

  const sb = getPublicSupabaseClient();
  if (!sb) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, message: 'Not configured' }, { status: 503 });
  }

  try {
    const out = await getPublicConfigCached(sb);
    recordApiRequest(performance.now() - start, true);
    return NextResponse.json(
      { ok: true, ...out },
      { headers: { 'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300' } },
    );
  } catch (err) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : 'Failed to load public config' },
      { status: 500 },
    );
  }
}
