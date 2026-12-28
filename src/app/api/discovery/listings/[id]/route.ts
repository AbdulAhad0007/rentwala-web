import { NextResponse, type NextRequest } from 'next/server';
import { getPublicListingCached, recordApiRequest } from '@/lib/scale-core';
import { enforceDiscoveryRateLimit, getPublicSupabaseClient } from '@/lib/services/discovery';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const start = performance.now();
  const rl = await enforceDiscoveryRateLimit(req, 'discovery:listing-detail', 120, 60);
  if (!rl.allowed) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, message: 'Too many requests' }, { status: 429 });
  }

  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, message: 'Invalid listing ID' }, { status: 400 });
  }

  const sb = getPublicSupabaseClient();
  if (!sb) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, message: 'Database unavailable' }, { status: 503 });
  }

  try {
    const out = await getPublicListingCached(sb, id);
    if (!out.listing) {
      recordApiRequest(performance.now() - start, false);
      return NextResponse.json({ ok: false, message: 'Listing not found' }, { status: 404 });
    }
    recordApiRequest(performance.now() - start, true);
    return NextResponse.json(
      { ok: true, listing: out.listing, cacheHit: out.cacheHit },
      { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } },
    );
  } catch (err) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : 'Failed to load listing' },
      { status: 500 },
    );
  }
}
