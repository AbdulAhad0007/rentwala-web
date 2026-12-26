import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Refund Policy',
  description: 'How verified payment cancellations, failed payments, and refunds are handled on RantWala (RentWala).',
  path: '/refund-policy',
});

export default function RefundPolicyPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Refund Policy', path: '/refund-policy' }])],
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-fg md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Refund Policy', href: '/refund-policy' }]} />

      <p className="text-xs font-bold uppercase tracking-wider text-primary">Payments &amp; Policies</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">Refund Policy</h1>
      <p className="mt-2 text-sm text-fg-subtle">Last updated: December 26, 2026 · Subject to payment-provider &amp; legal review</p>

      <div className="mt-6 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm text-fg">
        <strong className="font-semibold">Policy Notice:</strong> Online payment processing on RantWala is controlled by live platform configuration (`payments_enabled`). Exact bank settlement timelines depend on the active RBI-regulated payment partner once enabled and require legal review prior to commercial rollout.
      </div>

      <div className="mt-8 space-y-6 text-base leading-relaxed text-fg-muted">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">1. When No Online Payment Was Captured</h2>
          <p>
            If a booking request is declined, expires, or is cancelled without an online payment capture, no platform
            refund transaction is required.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">2. Verified Captured Payments</h2>
          <p>
            When online payments are enabled and a verified payment is captured against a booking that is subsequently
            cancelled or voided cleanly before rental start under platform rules, refund transactions are tracked by the
            backend payment ledger and recorded in notification history.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">3. Payment Disputes &amp; Support</h2>
          <p>
            If you see an unresolved payment status or unexpected charge, reach out via our{' '}
            <Link href="/contact" className="font-semibold text-primary underline">Contact page</Link> with your booking
            ID so staff can audit the transaction record.
          </p>
        </section>
      </div>
    </main>
  );
}
