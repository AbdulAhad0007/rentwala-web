import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { breadcrumbJsonLd, buildMetadata, organizationJsonLd } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'About RantWala (RentWala)',
  description:
    'Learn why RantWala (RentWala) was built to solve short-term parking, storage, garage, and commercial space discovery across India.',
  path: '/about',
  keywords: ['About RantWala', 'About RentWala', 'space rental platform India', 'DevForDevs'],
});

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [organizationJsonLd(), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])],
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'About', href: '/about' }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">About Us</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
          Making nearby unused space easy to find and book
        </h1>
        <p className="mt-5 text-base leading-relaxed text-fg-muted sm:text-lg">
          RantWala (also searched as RentWala) is an Indian location-first rental marketplace connecting people who need
          temporary or flexible space with property owners who have idle capacity nearby.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-fg">The discovery gap we address</h2>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted sm:text-base">
            Most property portals focus on multi-year residential apartments or commercial leases requiring large deposits
            and broker chains. Finding a clean parking slot for three hours, a lockable room for two weeks of household
            renovation storage, or a weekend retail kiosk often remains fragmented and word-of-mouth.
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-fg">Our mission &amp; approach</h2>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted sm:text-base">
            RantWala focuses on clear map-based discovery, upfront rates in Indian Rupees (₹), owner verification, and
            conflict-free calendar scheduling—giving both renters and property owners structured tools in one mobile-first
            platform.
          </p>
        </section>
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-fg">Who benefits from RantWala</h2>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="font-display text-base font-semibold text-primary">For Space Seekers (Renters)</h3>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Commuters, families, remote workers, and small merchants get map pins, duration filters, availability checks,
              and direct in-app chat without endless cold calls.
            </p>
            <Link href="/for-renters" className="mt-3 inline-block text-sm font-bold text-primary hover:underline">
              Explore renter workflow →
            </Link>
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-primary">For Space Owners</h3>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Homeowners, shopkeepers, and building managers can monetize empty driveways, garages, spare rooms, or
              desks while keeping address privacy protected until a booking is confirmed.
            </p>
            <Link href="/for-owners" className="mt-3 inline-block text-sm font-bold text-primary hover:underline">
              Explore owner workflow →
            </Link>
          </div>
        </div>
      </section>

      <DownloadCtaBanner />
    </main>
  );
}
