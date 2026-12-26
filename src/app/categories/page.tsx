import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { CATEGORIES } from '@/lib/catalog';
import { getPublicCategories } from '@/lib/services/marketplace';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const revalidate = 300;

export const metadata = buildMetadata({
  title: 'Rental Categories — Parking, Garages, Storage, Shops & Offices',
  description:
    'Browse all rental categories available on RantWala (RentWala): car and bike parking, lockable garages, storage rooms, commercial shops, office workspaces, warehouses, and event venues.',
  path: '/categories',
  keywords: [
    'rental spaces',
    'parking space for rent',
    'garage for rent',
    'storage space for rent',
    'shop for rent',
    'office space for rent',
  ],
});

async function getCounts(): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  const res = await getPublicCategories();
  for (const r of res.data) map.set(r.slug, r.active_listings ?? 0);
  return map;
}

export default async function CategoriesPage() {
  const counts = await getCounts();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Categories', path: '/categories' }])],
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Categories', href: '/categories' }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Supported Categories</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
          Every category you can rent or list on RantWala
        </h1>
        <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">
          Explore verified space types tailored for vehicles, storage, retail pop-ups, quiet work, logistics, and
          community events.
        </p>
      </div>

      <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => {
          const active = counts.get(cat.dbSlug);
          return (
            <article key={cat.slug} className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition hover:border-primary">
              <div>
                <h2 className="font-display text-xl font-semibold text-fg">{cat.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{cat.shortDesc}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-xs font-bold">
                <span className="text-fg-subtle">
                  {typeof active === 'number' && active > 0 ? `${active} active listings` : 'Open for listings'}
                </span>
                <Link href={`/categories/${cat.slug}`} className="text-primary hover:underline">
                  Explore {cat.name} →
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      <DownloadCtaBanner />
    </main>
  );
}
