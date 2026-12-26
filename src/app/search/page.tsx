import Link from 'next/link';
import type { Category, ListingSearchResult } from '@rentwala/shared-types';
import { formatPaise } from '@rentwala/utils';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { categoryHrefFromDbSlug } from '@/lib/catalog';
import { getPublicCategories, searchPublicListings } from '@/lib/services/marketplace';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: 'Search Rental Spaces Across India',
  description:
    'Search active parking spots, lockable garages, storage rooms, shops, offices, and warehouses near Indian cities on RantWala (RentWala).',
  path: '/search',
  keywords: ['find rental spaces', 'search parking spaces India', 'RantWala search'],
});

const CITIES = [
  { key: 'bengaluru', label: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { key: 'delhi', label: 'Delhi NCR', lat: 28.6139, lng: 77.209 },
  { key: 'mumbai', label: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { key: 'hyderabad', label: 'Hyderabad', lat: 17.385, lng: 78.4867 },
  { key: 'pune', label: 'Pune', lat: 18.5204, lng: 73.8567 },
  { key: 'chennai', label: 'Chennai', lat: 13.0827, lng: 80.2707 },
] as const;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; city?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? '').trim().slice(0, 100);
  const selectedCity = CITIES.find((c) => c.key === sp.city) ?? CITIES[0];
  const categorySlug = (sp.category ?? '').trim();

  const catsRes = await getPublicCategories();
  const categories: Category[] = catsRes.data;
  const matchedCategory = categories.find((c) => c.slug === categorySlug);
  const listingsRes = await searchPublicListings({
    lat: selectedCity.lat,
    lng: selectedCity.lng,
    radius_m: 35000,
    category_ids: matchedCategory ? [matchedCategory.id] : undefined,
    query: q || undefined,
    limit: 24,
    offset: 0,
  });
  const results: ListingSearchResult[] = listingsRes.data;
  const loadError = catsRes.error && listingsRes.error;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Search', path: '/search' }])],
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Search Spaces', href: '/search' }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Live Directory</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">
          Search Rental Spaces Nearby
        </h1>
        <p className="mt-3 text-base text-fg-muted">
          Filter active listings by city, category, or keyword. Interactive GPS radius and live hourly slot booking are
          available inside the RantWala Android app.
        </p>
      </div>

      <form method="GET" action="/search" className="mt-8 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-[1fr_180px_190px_auto] sm:p-5">
        <div>
          <label htmlFor="search-q" className="sr-only">Search keyword</label>
          <input
            id="search-q"
            name="q"
            defaultValue={q}
            maxLength={100}
            placeholder="Search parking, garage, Indiranagar, storage..."
            className="h-11 w-full rounded-xl border border-line-strong bg-bg px-3.5 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="search-city" className="sr-only">City</label>
          <select
            id="search-city"
            name="city"
            defaultValue={selectedCity.key}
            className="h-11 w-full rounded-xl border border-line-strong bg-bg px-3 text-sm text-fg focus:border-primary focus:outline-none"
          >
            {CITIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="search-cat" className="sr-only">Category</label>
          <select
            id="search-cat"
            name="category"
            defaultValue={categorySlug}
            className="h-11 w-full rounded-xl border border-line-strong bg-bg px-3 text-sm text-fg focus:border-primary focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-white transition hover:bg-primary-pressed"
        >
          Search
        </button>
      </form>

      <section className="mt-10" aria-live="polite">
        {loadError ? (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center">
            <p className="font-display text-lg font-semibold text-fg">Live search is temporarily unavailable</p>
            <p className="mt-2 text-sm text-fg-muted">
              Browse rental categories below or open the Android app to explore spaces on the map.
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center">
            <h2 className="font-display text-xl font-bold text-fg">
              No active spaces matched in {selectedCity.label}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-fg-muted">
              Try clearing filters, switching cities, or using live GPS search inside the RantWala Android app. Own a
              parking spot, garage, shop, or spare room? You can be the first to list here.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/for-owners" className="inline-flex h-10 items-center rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-pressed">
                List a Space
              </Link>
              <Link href="/categories" className="inline-flex h-10 items-center rounded-xl border border-line-strong bg-bg px-5 text-sm font-bold text-fg hover:border-primary">
                Browse All Categories
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm font-semibold text-fg-muted">
              Showing {results.length} space{results.length === 1 ? '' : 's'} near {selectedCity.label}
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((item) => {
                const rate = `${formatPaise(item.display_price_paise)} / ${item.display_unit}`;
                return (
                  <article key={item.id} className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-primary">
                        <Link href={categoryHrefFromDbSlug(item.category_slug)} className="hover:underline">
                          {item.category_name}
                        </Link>
                        {item.owner_verified && (
                          <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-bold text-success">
                            Verified Owner
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2 font-display text-lg font-semibold text-fg">{item.title}</h2>
                      <p className="mt-1 text-xs text-fg-subtle">
                        {[item.locality, item.city].filter(Boolean).join(', ') || 'Location available in app'}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                      <span className="font-display text-base font-bold text-fg">{rate}</span>
                      <Link href="/download" className="text-xs font-bold text-primary hover:underline">
                        Book in App →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      <DownloadCtaBanner />
    </main>
  );
}
