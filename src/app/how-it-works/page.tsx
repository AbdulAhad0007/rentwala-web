import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'How RantWala Works',
  description:
    'Step-by-step workflows for renters and property owners on RantWala (RentWala): map discovery, booking requests, verification, and rental management.',
  path: '/how-it-works',
  keywords: ['how RentWala works', 'how RantWala works', 'book space rental India', 'list rental space'],
});

const RENTER_STEPS = [
  ['1. Open RantWala', 'Launch the RantWala Android app and sign in via Email/Password or Mobile OTP (+91).'],
  ['2. Explore available spaces', 'Browse active listings on the live interactive map or switch to list mode.'],
  ['3. Search with location & filters', 'Enter a locality or PIN code, pick a category, and set hourly, daily, weekly, or custom durations.'],
  ['4. Open listing details', 'Inspect real photos, square-foot area (where listed), owner verification badge, and ratings.'],
  ['5. Review availability & ₹ pricing', 'Pick start and end times to verify slot availability and view the calculated upfront ₹ total.'],
  ['6. Complete booking workflow', 'Submit your request with notes for the owner; complete payment when online payments apply.'],
  ['7. Manage rentals in My Rents', 'View active bookings, chat with the owner, check directions, extend stays, or leave reviews.'],
] as const;

const OWNER_STEPS = [
  ['1. Register or sign in', 'Create a RantWala account or log in through the Android app or website portal.'],
  ['2. Complete profile & verification', 'Select Owner or Both account type, fill in your address, and submit KYC/verification documents.'],
  ['3. Create a listing', 'Choose the right category—Parking, Garage, Storage, Shop, Office, Warehouse, or Event Space.'],
  ['4. Add photos & space details', 'Upload clear daytime photos, pin your property location on the map, and enter space dimensions.'],
  ['5. Set rates & availability', 'Configure hourly, daily, weekly, or monthly ₹ prices alongside weekly operating hours and minimum notice.'],
  ['6. Manage requests in My Rents', 'Approve or decline booking enquiries, chat with renters, and track upcoming or completed bookings.'],
] as const;

export default function HowItWorksPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'How It Works', path: '/how-it-works' }])],
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'How It Works', href: '/how-it-works' }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Workflow Guide</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
          How RantWala Works for Renters &amp; Owners
        </h1>
        <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">
          Every workflow below reflects actual capabilities supported inside the RantWala mobile app and backend.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="renter-wf" className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 id="renter-wf" className="font-display text-2xl font-bold text-fg">Renter Workflow</h2>
          <ol className="mt-6 space-y-5">
            {RENTER_STEPS.map(([title, body]) => (
              <li key={title} className="rounded-xl border border-line bg-bg p-4">
                <h3 className="font-display text-base font-semibold text-primary">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-fg-muted">{body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <Link href="/for-renters" className="text-sm font-bold text-primary hover:underline">
              Detailed guide for renters →
            </Link>
          </div>
        </section>

        <section aria-labelledby="owner-wf" className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 id="owner-wf" className="font-display text-2xl font-bold text-fg">Property Owner Workflow</h2>
          <ol className="mt-6 space-y-5">
            {OWNER_STEPS.map(([title, body]) => (
              <li key={title} className="rounded-xl border border-line bg-bg p-4">
                <h3 className="font-display text-base font-semibold text-primary">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-fg-muted">{body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link href="/for-owners" className="text-sm font-bold text-primary hover:underline">
              Detailed guide for owners →
            </Link>
            <Link href="/download" className="text-sm font-bold text-fg hover:underline">
              Get RantWala App →
            </Link>
          </div>
        </section>
      </div>

      <DownloadCtaBanner />
    </main>
  );
}
