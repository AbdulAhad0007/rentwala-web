import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { CATEGORIES } from '@/lib/catalog';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'For Renters — Discover & Book Nearby Spaces',
  description:
    'Find parking spots, lockable garages, storage rooms, shops, workspaces, and venues nearby with RantWala (RentWala). Compare availability, chat with owners, and manage bookings in My Rents.',
  path: '/for-renters',
  keywords: ['rent a space online', 'RantWala for renters', 'hourly parking storage rental India'],
});

export default function ForRentersPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'For Renters', path: '/for-renters' }])],
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'For Renters', href: '/for-renters' }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">For Space Seekers</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
          Book exact hours or days—right where you need space
        </h1>
        <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">
          Skip rigid annual lock-ins and broker follow-ups. Compare verified spaces on a live map, inspect transparent
          rupee rates, and keep all booking status updates inside My Rents.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/search" className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-pressed">
            Search Available Spaces
          </Link>
          <Link href="/download" className="inline-flex h-11 items-center rounded-xl border border-line-strong bg-surface px-5 text-sm font-bold text-fg hover:border-primary">
            Get Android App
          </Link>
        </div>
      </div>

      <section className="mt-12 grid gap-5 md:grid-cols-2">
        {[
          [
            'Compare real listings side by side',
            'Filter by category, locality, and custom duration so you only view spaces that match your timing.',
          ],
          [
            'Verify availability before requesting',
            'Server-checked busy windows prevent overlap conflicts before the owner receives your booking request.',
          ],
          [
            'Direct chat for practical questions',
            'Ask owners about shutter clearance, lift access, loading timing, or power outlets directly inside the app.',
          ],
          [
            'Manage rentals from My Rents',
            'Track request approvals, open turn-by-turn directions, cancel within rules, extend stays, or rate your experience.',
          ],
        ].map(([title, desc]) => (
          <article key={title} className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-fg">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{desc}</p>
          </article>
        ))}
      </section>

      <section className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-fg">Explore spaces by category</h2>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/categories/${c.slug}`}
              className="rounded-full border border-line bg-bg px-4 py-2 text-sm font-semibold text-fg transition hover:border-primary hover:text-primary"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <DownloadCtaBanner />
    </main>
  );
}
