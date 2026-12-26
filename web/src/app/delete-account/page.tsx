import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = buildMetadata({
  title: 'Delete Account & Data',
  description: 'How to permanently delete your RantWala (RentWala) account and associated personal data.',
  path: '/delete-account',
});

export default function DeleteAccountPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Delete Account', path: '/delete-account' }])],
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-fg md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Delete Account', href: '/delete-account' }]} />
      <p className="text-xs font-bold uppercase tracking-wider text-primary">Account &amp; Privacy</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">Delete Account &amp; Data</h1>
      <p className="mt-2 text-sm text-fg-subtle">RantWala (`com.devfordevs.rentwala`)</p>

      <div className="mt-8 space-y-6 text-base leading-relaxed text-fg-muted">
        <section className="rounded-2xl border border-line bg-surface p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-fg">Option 1: Delete Instantly Inside the App</h2>
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>Open the <strong className="text-fg">RantWala</strong> app on your phone.</li>
            <li>Go to the <strong className="text-fg">Settings</strong> tab (bottom right).</li>
            <li>Tap <strong className="text-fg">Delete account</strong> and confirm.</li>
          </ol>
          <p className="text-sm text-fg-subtle">
            Note: Accounts with active or upcoming confirmed bookings must cancel those bookings before deleting.
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-fg">Option 2: Request Deletion Without the App</h2>
          <p>
            If you no longer have the app installed, email{' '}
            <a
              href={`mailto:${SITE.supportEmail}?subject=RantWala%20Account%20Deletion%20Request`}
              className="font-semibold text-primary underline"
            >
              {SITE.supportEmail}
            </a>{' '}
            from your registered email address with the subject <strong className="text-fg">RentWala Account Deletion Request</strong>.
            We will process your request within 7 business days.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">What Data Is Deleted vs. Retained</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-fg">Deleted:</strong> Your profile details, contact phone, address, saved bank
              details, uploaded verification documents, listings, and authentication session.
            </li>
            <li>
              <strong className="text-fg">Retained (if applicable):</strong> Completed financial transaction records
              required for tax, accounting, or fraud-prevention compliance.
            </li>
          </ul>
        </section>

        <p className="text-sm">
          Read our full{' '}
          <Link href="/privacy-policy" className="font-semibold text-primary underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
