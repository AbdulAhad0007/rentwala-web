import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Cancellation Policy',
  description: 'Booking request expiry, payment hold windows, and booking cancellation workflow on RantWala (RentWala).',
  path: '/cancellation-policy',
});

export default function CancellationPolicyPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Cancellation Policy', path: '/cancellation-policy' }])],
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-fg md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Cancellation Policy', href: '/cancellation-policy' }]} />

      <p className="text-xs font-bold uppercase tracking-wider text-primary">Bookings &amp; Policies</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">Cancellation Policy</h1>
      <p className="mt-2 text-sm text-fg-subtle">Last updated: December 26, 2026 · Subject to legal &amp; commercial review</p>

      <div className="mt-6 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm text-fg">
        <strong className="font-semibold">Policy Notice:</strong> Specific time-based fee tiers or commercial penalty schedules should be reviewed with legal counsel prior to enabling live commercial settlements.
      </div>

      <div className="mt-8 space-y-6 text-base leading-relaxed text-fg-muted">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">1. Pending Booking Requests</h2>
          <p>
            Renters may cancel a pending booking request inside <strong className="text-fg">My Rents</strong> before the
            owner approves or declines it. If an owner does not respond within the active request window (or before the
            booking start time), the pending request expires automatically.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">2. Payment Hold Windows</h2>
          <p>
            Once an owner approves a request when online payment confirmation is enabled, the slot is held temporarily
            for payment completion. If payment is not completed within the hold window, the booking expires automatically
            and the slot returns to availability.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">3. Confirmed &amp; Upcoming Bookings</h2>
          <p>
            Renters and owners can trigger cancellations from the booking detail screen before rental completion where
            permitted by current platform status rules, with reason logging visible in booking history. See our{' '}
            <Link href="/refund-policy" className="font-semibold text-primary underline">Refund Policy</Link> for
            settlement handling.
          </p>
        </section>
      </div>
    </main>
  );
}
