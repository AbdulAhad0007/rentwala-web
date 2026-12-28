import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DiscoverySearchClient } from '@/components/DiscoverySearchClient';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { BLOG_POSTS } from '@/lib/blog';
import { CATEGORIES } from '@/lib/catalog';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Explore Categories & Rental Guides',
  description:
    'Search RantWala (RentWala) space categories and guides for parking, lockable garages, storage rooms, shops, offices, warehouses, and event venues.',
  path: '/search',
  keywords: ['find rental spaces', 'search parking spaces India', 'RantWala search'],
});

export default function SearchPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Explore', path: '/search' }])],
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Explore Spaces', href: '/search' }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Space Directory</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">
          Browse Spaces &amp; Guides on RantWala
        </h1>
        <p className="mt-3 text-base text-fg-muted">
          Search verified public spaces across RantWala (keyword, city, price, or smart natural-language discovery), or
          open the Android app for real-time GPS map slots and instant owner chat.
        </p>
      </div>

      <DiscoverySearchClient />

      <section className="mt-10">
        <h2 className="font-display text-xl font-bold text-fg">All Rental Categories</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <article key={cat.slug} className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5">
              <div>
                <h3 className="font-display text-lg font-semibold text-fg">{cat.name}</h3>
                <p className="mt-2 text-sm text-fg-muted">{cat.shortDesc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs font-bold">
                <Link href={`/categories/${cat.slug}`} className="text-primary hover:underline">
                  View {cat.name} →
                </Link>
                <Link href="/download" className="text-fg-muted hover:text-fg">
                  Open in App
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-xl font-bold text-fg">Helpful Guides</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="rounded-2xl border border-line bg-surface p-5 transition hover:border-primary"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-primary">{post.categoryTag}</p>
              <h3 className="mt-1 font-display text-base font-semibold text-fg">{post.title}</h3>
              <p className="mt-1 text-sm text-fg-muted">{post.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <DownloadCtaBanner />
    </main>
  );
}
