import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Terms & Conditions',
  description: 'Terms and conditions for using the RantWala (RentWala) rental marketplace across India.',
  path: '/terms-and-conditions',
});

export default function TermsAndConditionsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Terms & Conditions', path: '/terms-and-conditions' }])],
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-fg md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Terms & Conditions', href: '/terms-and-conditions' }]} />

      <p className="text-xs font-bold uppercase tracking-wider text-primary">Legal</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">Terms &amp; Conditions</h1>
      <p className="mt-2 text-sm text-fg-subtle">Last updated: December 26, 2026 · RantWala (RentWala)</p>

      <div className="mt-8 space-y-6 text-base leading-relaxed text-fg-muted">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">1. Marketplace Role</h2>
          <p>
            RantWala provides an online marketplace connecting space owners (&ldquo;Owners&rdquo;) with renters
            seeking spaces (&ldquo;Renters&rdquo;) across parking, garages, storage rooms, shops, offices, warehouses,
            and event spaces. Space owners are responsible for accurate descriptions, permissions, and safe property
            access.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">2. Accounts &amp; Verification</h2>
          <p>
            You must provide accurate information and maintain account security. Owners may be required to complete
            identity and property verification before publishing listings publicly on the map.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">3. Bookings &amp; Pricing</h2>
          <p>
            Rates are shown upfront in Indian Rupees (₹) before sending a booking request. Bookings require owner
            approval and—where online payment mode is active—verified payment confirmation before exact access details
            unlock.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">4. Prohibited Use</h2>
          <p>
            Users may not post misleading listings, store hazardous or illegal goods, abuse OTP or booking workflows,
            circumvent platform safety controls, or harass others. RantWala may suspend accounts or listings violating
            these terms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">5. Related Policies</h2>
          <p>
            Please also review our{' '}
            <Link href="/privacy-policy" className="font-semibold text-primary underline">Privacy Policy</Link>,{' '}
            <Link href="/cancellation-policy" className="font-semibold text-primary underline">Cancellation Policy</Link>,{' '}
            <Link href="/refund-policy" className="font-semibold text-primary underline">Refund Policy</Link>, and{' '}
            <Link href="/safety" className="font-semibold text-primary underline">Safety Guidelines</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
