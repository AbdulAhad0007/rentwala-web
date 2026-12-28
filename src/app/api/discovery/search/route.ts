import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { recordApiRequest, searchRentalListings } from '@/lib/scale-core';
import { enforceDiscoveryRateLimit, getPublicSupabaseClient } from '@/lib/services/discovery';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const querySchema = z.object({
  q: z.string().trim().max(200).optional(),
  city: z.string().trim().max(100).optional(),
  locality: z.string().trim().max(120).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusM: z.coerce.number().int().min(100).max(100000).optional(),
  startAt: z.string().datetime({ offset: true }).optional(),
  endAt: z.string().datetime({ offset: true }).optional(),
  durationMinutes: z.coerce.number().int().min(15).max(525600).optional(),
  categoryIds: z.string().trim().max(1000).optional(),
  minPricePaise: z.coerce.number().int().min(0).max(1000000000).optional(),
  maxPricePaise: z.coerce.number().int().min(0).max(1000000000).optional(),
  sort: z.enum(['relevance', 'distance', 'price_asc', 'price_desc', 'rating']).optional(),
  mode: z.enum(['auto', 'keyword', 'semantic']).default('auto'),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).max(2000).default(0),
});

export async function GET(req: NextRequest) {
  const start = performance.now();
  const rl = await enforceDiscoveryRateLimit(req, 'discovery:search', 60, 60);
  if (!rl.allowed) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json(
      { ok: false, message: 'Too many search requests. Please wait a moment.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } },
    );
  }

  const rawParams = Object.fromEntries(req.nextUrl.searchParams.entries());
  const parsed = querySchema.safeParse(rawParams);
  if (!parsed.success) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json(
      { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid search parameters.' },
      { status: 400 },
    );
  }

  const sb = getPublicSupabaseClient();
  if (!sb) {
    recordApiRequest(performance.now() - start, false);
    return NextResponse.json({ ok: false, message: 'Search backend not configured.' }, { status: 503 });
  }

  try {
    const p = parsed.data;
    const categoryIds = p.categoryIds
      ? p.categoryIds
          .split(',')
          .map((s) => s.trim())
          .filter((s) => /^[0-9a-f-]{36}$/i.test(s))
      : undefined;

    const result = await searchRentalListings(sb, {
      query: p.q || undefined,
      city: p.city || undefined,
      locality: p.locality || undefined,
      lat: p.lat,
      lng: p.lng,
      radiusM: p.radiusM,
      startAt: p.startAt,
      endAt: p.endAt,
      durationMinutes: p.durationMinutes,
      categoryIds: categoryIds?.length ? categoryIds : undefined,
      minPricePaise: p.minPricePaise,
      maxPricePaise: p.maxPricePaise,
      sort: p.sort,
      mode: p.mode,
      limit: p.limit,
      offset: p.offset,
    });

    recordApiRequest(performance.now() - start, true);
    return NextResponse.json(
      {
        ok: true,
        ...result,
      },
      { headers: { 'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=30' } },
    );
  } catch (err) {
    recordApiRequest(performance.now() - start, false);
    const msg = err instanceof Error ? err.message : 'Search failed';
    return NextResponse.json({ ok: false, message: msg }, { status: 500 });
  }
}
