import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/services/discovery', () => ({
  enforceDiscoveryRateLimit: vi.fn(async () => ({
    allowed: true,
    count: 1,
    limit: 60,
    retryAfterSeconds: 0,
    source: 'fallback',
  })),
  getPublicSupabaseClient: vi.fn(() => null),
}));

import { GET as searchGet } from '@/app/api/discovery/search/route';
import { GET as listingGet } from '@/app/api/discovery/listings/[id]/route';
import { POST as invalidatePost } from '@/app/api/discovery/invalidate/route';

describe('Discovery API routes security & validation', () => {
  it('rejects out-of-range coordinates with 400', async () => {
    const req = new NextRequest('https://rantwala.in/api/discovery/search?lat=999&lng=77');
    const res = await searchGet(req);
    expect(res.status).toBe(400);
  });

  it('rejects non-UUID listing ids with 400', async () => {
    const req = new NextRequest('https://rantwala.in/api/discovery/listings/not-a-uuid');
    const res = await listingGet(req, { params: Promise.resolve({ id: 'not-a-uuid' }) });
    expect(res.status).toBe(400);
  });

  it('rejects unauthenticated cache invalidation requests with 401', async () => {
    const req = new NextRequest('https://rantwala.in/api/discovery/invalidate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ listingId: '00000000-0000-4000-a000-000000000001' }),
    });
    const res = await invalidatePost(req);
    expect(res.status).toBe(401);
  });
});
