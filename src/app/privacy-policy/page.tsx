import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = buildMetadata({
  title: 'Privacy Policy',
  description: 'How RantWala (RentWala) collects, uses, stores, and protects personal and location data.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Privacy Policy', path: '/privacy-policy' }])],
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-fg md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Privacy Policy', href: '/privacy-policy' }]} />

      <p className="text-xs font-bold uppercase tracking-wider text-primary">Legal</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">Privacy Policy</h1>
      <p className="mt-2 text-sm text-fg-subtle">
        Last updated: December 26, 2026 · Applies to RantWala ({SITE.alternateName}) Android (`{SITE.androidPackage}`) and Web (`rantwala.in`)
      </p>

      <div className="mt-8 space-y-6 text-base leading-relaxed text-fg-muted">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">1. Information We Collect</h2>
          <p>
            When you create an account or use RantWala, we collect information you provide directly: your full name,
            email address, mobile phone number, address details, profile photo, and—if you list spaces as an owner—listing
            photos, property location, verification documents (such as government ID or property proof), and payout bank
            details.
          </p>
          <p>
            With your permission, we also access device location to show nearby rentable spaces on the map and generate
            directions, and camera/photo library access when you upload profile or listing photos.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">2. How We Use Your Information</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>To create and authenticate your account (Email/Password, Google OAuth, and SMS OTP verification).</li>
            <li>To display nearby spaces on the map, calculate booking quotes in ₹, and process booking requests.</li>
            <li>To verify space owners before listings go live and coordinate owner payouts.</li>
            <li>To enable in-app chat and push notifications for booking updates and messages.</li>
            <li>To prevent fraud, enforce our Terms &amp; Conditions, and protect platform security.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">3. Data Sharing &amp; Storage</h2>
          <p>
            We do not sell your personal data. Exact street addresses and contact phone numbers are shared with the
            other party only after a booking is confirmed. Data is stored on Supabase infrastructure with HTTPS/TLS
            encryption in transit and database row-level security (RLS) policies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">4. Account &amp; Data Deletion</h2>
          <p>
            You can permanently delete your account inside the app under <strong className="text-fg">Settings → Delete account</strong>,
            or follow our <Link href="/delete-account" className="font-semibold text-primary underline">Account &amp; Data Deletion</Link> guide.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">5. Contact</h2>
          <p>
            For privacy inquiries or data access requests, contact{' '}
            <a href={`mailto:${SITE.supportEmail}`} className="font-semibold text-primary underline">
              {SITE.supportEmail}
            </a>{' '}
            or use our <Link href="/contact" className="font-semibold text-primary underline">Contact page</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
