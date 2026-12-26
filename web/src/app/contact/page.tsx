import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { breadcrumbJsonLd, buildMetadata, organizationJsonLd } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { ContactForm } from './ContactForm';

export const metadata = buildMetadata({
  title: 'Contact RantWala Support',
  description:
    'Contact the RantWala (RentWala) team for Android Closed Testing access, listing support, privacy inquiries, or general questions.',
  path: '/contact',
  keywords: ['contact RantWala', 'RentWala support', 'RantWala help'],
});

export default function ContactPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [organizationJsonLd(), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])],
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Contact', href: '/contact' }]} />

      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Get in Touch</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-4xl">Contact RantWala</h1>
          <p className="mt-4 text-base leading-relaxed text-fg-muted">
            Have questions about bookings, property verification, Android Closed Testing, or data privacy? Reach our
            support team using the form or email directly.
          </p>

          <div className="mt-8 space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-fg-subtle">Support Email</p>
              <a href={`mailto:${SITE.supportEmail}`} className="mt-1 inline-block text-sm font-bold text-primary hover:underline">
                {SITE.supportEmail}
              </a>
              <p className="mt-1 text-xs text-fg-subtle">Also configurable via `NEXT_PUBLIC_SUPPORT_EMAIL` and `platform_settings`.</p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-fg-subtle">Helpful Links</p>
              <ul className="mt-2 space-y-1.5 text-sm text-fg-muted">
                <li><Link href="/faq" className="text-primary hover:underline">Read Frequently Asked Questions</Link></li>
                <li><Link href="/download" className="text-primary hover:underline">Android Closed Testing Information</Link></li>
                <li><Link href="/delete-account" className="text-primary hover:underline">Account &amp; Data Deletion Guide</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <ContactForm />
      </div>
    </main>
  );
}
