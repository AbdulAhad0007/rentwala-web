import { NextResponse, type NextRequest } from 'next/server';
import { getSimilarListingsCached, recordApiRequest } from '@/lib/scale-core';
import { enforceDiscoveryRateLimit, getPublicSupabaseClient } from '@/lib/services/discovery';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const start = performance.now();
  const rl = await enforceDiscoveryRateLimit(req, 'discovery:similar', 90, 60);
  if (!rl.allowed) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, results: [] }, { status: 429 });
  }

  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ ok: false, message: 'Invalid listing ID' }, { status: 400 });
  }

  const limitRaw = Number(req.nextUrl.searchParams.get('limit') ?? 6);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.round(limitRaw), 1), 12) : 6;

  const sb = getPublicSupabaseClient();
  if (!sb) {
    return NextResponse.json({ ok: false, results: [] }, { status: 503 });
  }

  try {
    const out = await getSimilarListingsCached(sb, id, limit);
    recordApiRequest(performance.now() - start, true);
    return NextResponse.json({ ok: true, ...out });
  } catch (err) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json(
      { ok: false, results: [], message: err instanceof Error ? err.message : 'Failed' },
      { status: 500 },
    );
  }
}
