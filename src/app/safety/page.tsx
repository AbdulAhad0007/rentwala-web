import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Trust & Safety',
  description:
    'Learn how RantWala (RentWala) protects location privacy, owner verification, booking integrity, and safe user communication.',
  path: '/safety',
});

export default function SafetyPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Trust & Safety', path: '/safety' }])],
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Trust & Safety', href: '/safety' }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Trust &amp; Safety</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
          Built-in safeguards for spaces, bookings, and privacy
        </h1>
        <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">
          RantWala enforces server-side privacy boundaries, moderation review, and reporting workflows across both mobile
          and web.
        </p>
      </div>

      <section className="mt-10 grid gap-5 md:grid-cols-2">
        {[
          [
            'Approximate location until confirmation',
            'Public discovery listings reveal an approximate area on the map. Exact street address and private contact details stay hidden until a booking is confirmed.',
          ],
          [
            'Owner identity & listing moderation',
            'Property owners submit verification documents and listings pass moderation review before becoming discoverable.',
          ],
          [
            'Server-side booking & price integrity',
            'Prices are calculated in Postgres from owner unit rates, preventing client-side price tampering or overlapping confirmed bookings.',
          ],
          [
            'In-app chat & user reporting',
            'Keep questions and handoff details inside in-app chat. Suspect listings, unsafe properties, or policy violations can be reported directly from the app.',
          ],
        ].map(([title, desc]) => (
          <article key={title} className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-fg">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{desc}</p>
          </article>
        ))}
      </section>

      <div className="mt-8 rounded-2xl border border-line bg-surface p-6 text-sm text-fg-muted">
        Need to report a safety concern or suspicious listing?{' '}
        <Link href="/contact" className="font-bold text-primary underline">Contact RantWala Support</Link>.
      </div>

      <DownloadCtaBanner />
    </main>
  );
}
