import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { autocompleteListings, recordApiRequest } from '@/lib/scale-core';
import { enforceDiscoveryRateLimit, getPublicSupabaseClient } from '@/lib/services/discovery';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const schema = z.object({
  q: z.string().trim().min(2).max(80),
  limit: z.coerce.number().int().min(1).max(12).default(6),
});

export async function GET(req: NextRequest) {
  const start = performance.now();
  const rl = await enforceDiscoveryRateLimit(req, 'discovery:autocomplete', 120, 60);
  if (!rl.allowed) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, suggestions: [] }, { status: 429 });
  }

  const parsed = schema.safeParse(Object.fromEntries(req.nextUrl.searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ ok: true, suggestions: [], source: 'postgres', cacheHit: false });
  }

  const sb = getPublicSupabaseClient();
  if (!sb) {
    return NextResponse.json({ ok: false, suggestions: [] }, { status: 503 });
  }

  try {
    const out = await autocompleteListings(sb, parsed.data.q, parsed.data.limit);
    recordApiRequest(performance.now() - start, true);
    return NextResponse.json({ ok: true, ...out });
  } catch {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: true, suggestions: [], source: 'postgres', cacheHit: false });
  }
}
