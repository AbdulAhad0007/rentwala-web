import type { MetadataRoute } from 'next';
import { BLOG_POSTS } from '@/lib/blog';
import { CATEGORIES } from '@/lib/catalog';
import { CANONICAL_DOMAIN } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = CANONICAL_DOMAIN;

  const staticRoutes: { path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }[] = [
    { path: '/', changeFrequency: 'daily', priority: 1.0 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/how-it-works', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/features', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/categories', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/download', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/for-renters', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/for-owners', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/faq', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/blog', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/search', changeFrequency: 'daily', priority: 0.8 },
    { path: '/safety', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/privacy-policy', changeFrequency: 'monthly', priority: 0.4 },
    { path: '/terms-and-conditions', changeFrequency: 'monthly', priority: 0.4 },
    { path: '/cancellation-policy', changeFrequency: 'monthly', priority: 0.4 },
    { path: '/refund-policy', changeFrequency: 'monthly', priority: 0.4 },
    { path: '/delete-account', changeFrequency: 'monthly', priority: 0.4 },
  ];

  return [
    ...staticRoutes.map((r) => ({
      url: r.path === '/' ? `${base}/` : `${base}${r.path}`,
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...CATEGORIES.map((cat) => ({
      url: `${base}/categories/${cat.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    })),
    ...BLOG_POSTS.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
