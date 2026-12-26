import { AppShowcase } from '@/components/AppShowcase';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { breadcrumbJsonLd, buildMetadata, softwareAppJsonLd } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Features',
  description:
    'Explore actual features inside the RantWala (RentWala) Android app: interactive map discovery, filters, My Rents booking management, real-time chat, push notifications, and offline recovery.',
  path: '/features',
  keywords: ['RantWala features', 'RentWala app features', 'map space rental search', 'offline rental app'],
});

const CAPABILITIES = [
  {
    name: 'Map-Based Rental Discovery',
    desc: 'Interactive street map with price badges and cluster markers so you can spot nearby availability immediately.',
  },
  {
    name: 'Location & Radius Search',
    desc: 'Search across cities, localities, or PIN codes, or re-center on your GPS location when granted.',
  },
  {
    name: 'Duration, Price & Category Filters',
    desc: 'Filter listings by Any Time, 1 hour, 3 hours, 5 hours, 1 day, or custom start/end windows alongside budget caps.',
  },
  {
    name: 'Listing Details & Area Info',
    desc: 'Review uploaded space photos, multi-unit pricing (hour/day/week/month), square-foot area, and owner rating.',
  },
  {
    name: 'Live Availability Checks',
    desc: 'Backend date-range checks enforce weekly operating schedules and block double bookings on occupied windows.',
  },
  {
    name: 'My Rents Management',
    desc: 'Dedicated tabs for active bookings, pending owner requests, rental history, cancellations, extensions, and reviews.',
  },
  {
    name: 'Owner Listing Management',
    desc: 'Draft, submit for review, pause/resume, relist expired spaces, and respond directly to incoming requests.',
  },
  {
    name: 'Direct In-App Chat',
    desc: 'Message space owners or renters directly with real-time presence indicators and booking context attached.',
  },
  {
    name: 'Push & In-App Notifications',
    desc: 'Receive timely alerts for chat messages, booking requests, approvals, payment updates, reminders, and KYC status.',
  },
  {
    name: 'Owner Verification & Moderation',
    desc: 'Owners submit verification documents reviewed by platform staff before listings go live on the public map.',
  },
  {
    name: 'Light, Dark & System Appearance',
    desc: 'Comfortable reading in bright outdoor daylight (default Light) or Dark mode inside Settings.',
  },
  {
    name: 'Global Network & Offline Recovery',
    desc: 'Detects offline or server-unavailable states cleanly without crashing or dropping entered form state, while blocking duplicate bookings offline.',
  },
] as const;

export default function FeaturesPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [softwareAppJsonLd(), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Features', path: '/features' }])],
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Features', href: '/features' }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Inside RantWala</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
          Every feature built into the RantWala platform
        </h1>
        <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">
          Built around reliable booking logic, address privacy, and responsive Android performance—even under unstable
          mobile connectivity.
        </p>
      </div>

      <section className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CAPABILITIES.map((cap) => (
          <article key={cap.name} className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-fg">{cap.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{cap.desc}</p>
          </article>
        ))}
      </section>

      <section className="mt-16">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Real App Screens</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-fg sm:text-3xl">See RantWala on Android</h2>
        </div>
        <AppShowcase />
      </section>

      <DownloadCtaBanner />
    </main>
  );
}
