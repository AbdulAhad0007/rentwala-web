import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolvePublicMediaUrl } from '../media';
import robots from '../../app/robots';

describe('cloud portability & AWS readiness adapters', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('disallows legacy web sign-in and dashboard routes in robots.txt', () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule?.disallow).toContain('/login');
    expect(rule?.disallow).toContain('/dashboard');
    expect(rule?.disallow).toContain('/onboarding');
  });

  it('resolves S3/CloudFront CDN URL when NEXT_PUBLIC_MEDIA_CDN_URL is set', () => {
    vi.stubEnv('NEXT_PUBLIC_MEDIA_CDN_URL', 'https://cdn.rantwala.in');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://demo.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'anon-key');
    expect(resolvePublicMediaUrl('listing-images', 'a/b.jpg')).toBe('https://cdn.rantwala.in/listing-images/a/b.jpg');
  });

  it('supports DATA_PROVIDER=aws catalog & search HTTP endpoints', async () => {
    vi.stubEnv('DATA_PROVIDER', 'aws');
    vi.stubEnv('AWS_API_BASE_URL', 'https://api.rantwala.in');
    vi.stubEnv('AWS_API_KEY', 'test-aws-key');

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ categories: [{ id: '1', slug: 'parking', name: 'Parking', description: null, icon: 'car', active_listings: 4 }] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ listings: [] }),
      });
    vi.stubGlobal('fetch', fetchMock);
    vi.mock('server-only', () => ({}));

    vi.resetModules();
    const { getPublicCategories, searchPublicListings } = await import('./marketplace');

    const cats = await getPublicCategories();
    expect(cats.error).toBe(false);
    expect(cats.data[0]?.slug).toBe('parking');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.rantwala.in/v1/categories',
      expect.objectContaining({ headers: expect.objectContaining({ 'x-api-key': 'test-aws-key' }) }),
    );

    const search = await searchPublicListings({ lat: 12.97, lng: 77.59, radius_m: 5000, limit: 10, offset: 0 });
    expect(search.error).toBe(false);
    expect(search.data).toEqual([]);
  });
});
