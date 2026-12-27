import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/env', () => ({
  env: { siteUrl: 'https://rantwala.in', canonicalUrl: 'https://rantwala.in', configured: false },
}));

import robots from './robots';
import sitemap from './sitemap';
import manifest from './manifest';
import { BLOG_POSTS } from '@/lib/blog';
import { CATEGORIES } from '@/lib/catalog';
import webConfig from '../../next.config';

describe('web SEO, canonicals, redirects, and discoverability', () => {
  it('exposes robots.txt pointing to canonical https://rantwala.in/sitemap.xml', () => {
    const r = robots();
    expect(r.sitemap).toBe('https://rantwala.in/sitemap.xml');
    expect(r.host).toBe('https://rantwala.in');
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule?.allow).toContain('/');
    expect(rule?.disallow).toContain('/api/');
    expect(rule?.disallow).toContain('/login');
    expect(rule?.disallow).toContain('/dashboard');
    expect(rule?.disallow).toContain('/onboarding');
  });

  it('exposes dynamic sitemap.xml covering all marketing, category, blog, and legal routes', () => {
    const entries = sitemap();
    const urls = new Set(entries.map((e) => e.url));

    expect(urls.has('https://rantwala.in/')).toBe(true);
    expect(urls.has('https://rantwala.in/about')).toBe(true);
    expect(urls.has('https://rantwala.in/how-it-works')).toBe(true);
    expect(urls.has('https://rantwala.in/features')).toBe(true);
    expect(urls.has('https://rantwala.in/categories')).toBe(true);
    expect(urls.has('https://rantwala.in/download')).toBe(true);
    expect(urls.has('https://rantwala.in/for-renters')).toBe(true);
    expect(urls.has('https://rantwala.in/for-owners')).toBe(true);
    expect(urls.has('https://rantwala.in/faq')).toBe(true);
    expect(urls.has('https://rantwala.in/contact')).toBe(true);
    expect(urls.has('https://rantwala.in/blog')).toBe(true);
    expect(urls.has('https://rantwala.in/privacy-policy')).toBe(true);
    expect(urls.has('https://rantwala.in/terms-and-conditions')).toBe(true);
    expect(urls.has('https://rantwala.in/cancellation-policy')).toBe(true);
    expect(urls.has('https://rantwala.in/refund-policy')).toBe(true);
    expect(urls.has('https://rantwala.in/safety')).toBe(true);
    expect(urls.has('https://rantwala.in/delete-account')).toBe(true);

    for (const c of CATEGORIES) {
      expect(urls.has(`https://rantwala.in/categories/${c.slug}`)).toBe(true);
    }
    for (const p of BLOG_POSTS) {
      expect(urls.has(`https://rantwala.in/blog/${p.slug}`)).toBe(true);
    }
  });

  it('configures permanent redirects from legacy policy and singular category slugs', async () => {
    const redirects = (await webConfig.redirects?.()) ?? [];
    const bySource = new Map(redirects.map((r) => [r.source, r]));
    expect(bySource.get('/privacy')?.destination).toBe('/privacy-policy');
    expect(bySource.get('/privacy')?.permanent).toBe(true);
    expect(bySource.get('/terms')?.destination).toBe('/terms-and-conditions');
    expect(bySource.get('/terms')?.permanent).toBe(true);
    expect(bySource.get('/categories/garage')?.destination).toBe('/categories/garages');
  });

  it('exposes manifest referencing both RantWala and RentWala with violet theme', () => {
    const m = manifest();
    expect(m.name).toContain('RantWala');
    expect(m.name).toContain('RentWala');
    expect(m.theme_color).toBe('#7C3AED');
    const sizes = new Set((m.icons ?? []).map((i) => i.sizes));
    expect(sizes.has('48x48')).toBe(true);
    expect(sizes.has('96x96')).toBe(true);
    expect(sizes.has('192x192')).toBe(true);
    expect(sizes.has('512x512')).toBe(true);
  });
});
