import Image from 'next/image';
import Link from 'next/link';
import type { Category } from '@rentwala/shared-types';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { FaqAccordion } from '@/components/FaqAccordion';
import { CATEGORIES, categoryHrefFromDbSlug } from '@/lib/catalog';
import { HOMEPAGE_FAQS } from '@/lib/faq';
import { getPublicCategories } from '@/lib/services/marketplace';
import { faqJsonLd, organizationJsonLd, softwareAppJsonLd, websiteJsonLd } from '@/lib/seo';
import { getAppDownloadCta } from '@/lib/site';

export const revalidate = 300;

async function getLiveCategoryCounts(): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  const res = await getPublicCategories();
  for (const r of res.data as Category[]) {
    counts.set(r.slug, r.active_listings ?? 0);
  }
  return counts;
}

const FEATURES = [
  {
    t: 'Map-based space discovery',
    d: 'Browse nearby pins with upfront ₹ rates, move across neighbourhoods or PIN codes, and open listings right from the map.',
  },
  {
    t: 'Flexible rental durations',
    d: 'Filter spaces by the hour, 3 hours, 5 hours, full day, week, month, or custom start and end dates.',
  },
  {
    t: 'Owner & listing moderation',
    d: 'Property owners complete verification checks and listings go through approval before appearing on the live discovery map.',
  },
  {
    t: 'Address & contact privacy',
    d: 'Public search shows the approximate neighbourhood only. Exact addresses and phone numbers unlock after booking confirmation.',
  },
  {
    t: 'Real-time booking & chat',
    d: 'Clarify vehicle clearance, gate timing, or loading access inside in-app chat and track requests in My Rents.',
  },
  {
    t: 'Offline & network resilience',
    d: 'Built with connectivity detection, cached views, and duplicate-booking protection so spotty mobile data never creates double requests.',
  },
] as const;

export default async function HomePage() {
  const counts = await getLiveCategoryCounts();
  const appCta = getAppDownloadCta();

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [organizationJsonLd(), websiteJsonLd(), softwareAppJsonLd(), faqJsonLd([...HOMEPAGE_FAQS])],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />

      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-[1.15fr_0.85fr] md:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              RantWala · RentWala · India Space Marketplace
            </p>
            <h1 className="mt-5 font-display text-3xl font-bold leading-[1.12] tracking-tight text-fg sm:text-5xl lg:text-[3.35rem]">
              Find the Right Space. <span className="text-primary">Rent It with RantWala.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-fg-muted sm:text-lg">
              Discover and book nearby parking spots, lockable garages, storage rooms, retail shops, offices, warehouses,
              and event venues by the hour, day, week, or month—or earn from unused space you own.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/search"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-white shadow-sm transition hover:bg-primary-pressed"
              >
                Explore Rentals
              </Link>
              <Link
                href="/download"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-line-strong bg-bg px-6 text-sm font-bold text-fg transition hover:border-primary hover:text-primary"
              >
                Download the RantWala App
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-fg-subtle">
              <span>{appCta.badge}</span>
              <span>Upfront pricing in ₹</span>
              <Link href="/for-owners" className="text-primary hover:underline">
                List your property →
              </Link>
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-4">
            <div className="overflow-hidden rounded-2xl border border-line bg-bg p-2 shadow-lg shadow-primary/10">
              <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl">
                <Image
                  src="/images/screenshot-explore.png"
                  alt="RantWala Explore Map showing parking spaces and live rates in Indian Rupees"
                  fill
                  priority
                  sizes="(max-width: 768px) 45vw, 210px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-bg p-2 shadow-lg shadow-primary/10">
              <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl">
                <Image
                  src="/images/screenshot-details.png"
                  alt="RantWala Listing Details showing hourly, daily, and weekly rates and availability"
                  fill
                  priority
                  sizes="(max-width: 768px) 45vw, 210px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Rental Categories</p>
            <h2 id="categories-heading" className="mt-2 font-display text-2xl font-bold tracking-tight text-fg sm:text-3xl">
              Spaces built around real everyday needs
            </h2>
          </div>
          <Link href="/categories" className="text-sm font-bold text-primary hover:underline">
            View all categories →
          </Link>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const count = counts.get(cat.dbSlug);
            return (
              <li key={cat.slug}>
                <Link
                  href={categoryHrefFromDbSlug(cat.dbSlug)}
                  className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 transition hover:border-primary"
                >
                  <div>
                    <h3 className="font-display text-lg font-semibold text-fg">{cat.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-fg-muted">{cat.shortDesc}</p>
                  </div>
                  <p className="mt-4 text-xs font-bold text-primary">
                    {typeof count === 'number' && count > 0 ? `${count} active listings` : 'Explore category →'}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="features-heading" className="border-y border-line bg-surface py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Platform Overview</p>
            <h2 id="features-heading" className="mt-2 font-display text-2xl font-bold tracking-tight text-fg sm:text-3xl">
              Map search, transparent scheduling, and direct communication
            </h2>
            <p className="mt-3 text-base text-fg-muted">
              Whether you call it RantWala or RentWala, every screen is designed for quick local discovery and dependable
              booking coordination.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.t} className="rounded-2xl border border-line bg-bg p-6">
                <h3 className="font-display text-lg font-semibold text-fg">{f.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{f.d}</p>
              </article>
            ))}
          </div>

          <div className="mt-8">
            <Link href="/features" className="inline-flex h-11 items-center rounded-xl border border-line-strong bg-surface px-5 text-sm font-bold text-fg hover:border-primary hover:text-primary">
              See all RantWala features →
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">For Renters</p>
            <h2 id="how-heading" className="mt-2 font-display text-2xl font-bold text-fg">
              Find and book in three steps
            </h2>
            <ol className="mt-6 space-y-5">
              {[
                ['Search map & duration', 'Enter a locality or use GPS, then select 1 hour, 3 hours, daily, weekly, or custom dates.'],
                ['Inspect availability & ₹ pricing', 'Check photos, area size, busy windows, and calculated upfront total before requesting.'],
                ['Request & access', 'Message the owner if needed. Once confirmed, view exact address and directions inside My Rents.'],
              ].map(([title, desc], idx) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-fg">{title}</h3>
                    <p className="mt-1 text-sm text-fg-muted">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/for-renters" className="text-sm font-bold text-primary hover:underline">
                Renter guide →
              </Link>
              <Link href="/how-it-works" className="text-sm font-bold text-fg-muted hover:text-fg">
                Full workflow →
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">For Property Owners</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-fg">Put idle space to work</h2>
            <ol className="mt-6 space-y-5">
              {[
                ['Complete profile & verification', 'Switch to Owner or Both mode, submit identity/property documents, and configure payout preferences.'],
                ['Pin space, set pricing & hours', 'Add photos, hourly/daily/weekly/monthly ₹ rates, and weekly operating windows before submitting for approval.'],
                ['Approve requests on your terms', 'Review renter notes, manage requests in My Rents, and coordinate handoff via verified bookings.'],
              ].map(([title, desc], idx) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-fg">{title}</h3>
                    <p className="mt-1 text-sm text-fg-muted">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/for-owners" className="text-sm font-bold text-primary hover:underline">
                Owner workflow →
              </Link>
              <Link href="/download" className="text-sm font-bold text-fg-muted hover:text-fg">
                List in RantWala App →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="trust-heading" className="border-y border-line bg-surface py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Trust &amp; Architecture</p>
            <h2 id="trust-heading" className="mt-2 font-display text-2xl font-bold tracking-tight text-fg sm:text-3xl">
              Security and booking clarity built into the database layer
            </h2>
            <p className="mt-3 text-base leading-relaxed text-fg-muted">
              Exact location coordinates and phone numbers remain private until a booking reaches confirmed status.
              Server-side calendar exclusion prevents overlapping bookings on the same slot, and moderation reviews apply
              before listings appear publicly.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link href="/safety" className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-pressed">
                Read Safety Standards
              </Link>
              <Link href="/about" className="inline-flex h-11 items-center rounded-xl border border-line-strong bg-bg px-5 text-sm font-bold text-fg hover:border-primary">
                About RantWala
              </Link>
            </div>
          </div>
          <div className="grid gap-3">
            {[
              ['Exact address gated until confirmed', 'Public map markers display approximate neighbourhood area only.'],
              ['Server-calculated ₹ quotes', 'Prices are validated server-side from owner-configured unit rates.'],
              ['Overlap-free calendar locking', 'Database constraints reject conflicting confirmed reservations automatically.'],
            ].map(([title, body]) => (
              <div key={title} className="rounded-xl border border-line bg-bg p-4">
                <p className="font-display text-sm font-semibold text-fg">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-fg-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="mx-auto max-w-4xl px-4 pt-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Questions &amp; Answers</p>
            <h2 id="faq-heading" className="mt-2 font-display text-2xl font-bold tracking-tight text-fg sm:text-3xl">
              Frequently asked questions
            </h2>
          </div>
          <Link href="/faq" className="text-sm font-bold text-primary hover:underline">
            View full FAQ →
          </Link>
        </div>
        <FaqAccordion items={HOMEPAGE_FAQS} />
      </section>

      <DownloadCtaBanner />
    </main>
  );
}
