import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'For Property Owners — List Unused Space',
  description:
    'Turn unused parking spots, garages, rooms, shops, offices, or warehouses into listings on RantWala (RentWala). Control pricing, availability hours, and booking approvals.',
  path: '/for-owners',
  keywords: ['list rental space India', 'RantWala for owners', 'rent out parking space India', 'monetize unused space'],
});

export default function ForOwnersPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'For Owners', path: '/for-owners' }])],
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'For Owners', href: '/for-owners' }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">For Space Owners</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
          Earn from idle driveways, garages, rooms, and commercial spaces
        </h1>
        <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">
          Keep full control over your rates, weekly availability schedule, and booking approvals while RantWala protects
          your exact address until confirmation.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/download" className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-pressed">
            Get RantWala App to List a Space
          </Link>
          <Link href="/how-it-works" className="inline-flex h-11 items-center rounded-xl border border-line-strong bg-surface px-5 text-sm font-bold text-fg hover:border-primary">
            Read Owner Workflow
          </Link>
        </div>
      </div>

      <section className="mt-12 grid gap-5 md:grid-cols-2">
        {[
          [
            'Flexible pricing units in ₹',
            'Choose any combination of hourly, daily, weekly, or monthly pricing and set minimum/maximum booking durations.',
          ],
          [
            'Protected address until booking confirmation',
            'Public map discovery shows an approximate area radius only. Exact directions unlock after a booking is confirmed.',
          ],
          [
            'Identity verification & moderation',
            'Complete owner verification inside Settings/Verification so renters know listings come from verified hosts.',
          ],
          [
            'Manage requests & schedule anytime',
            'Approve or decline incoming requests, pause a listing whenever you need the space, or relist expired slots.',
          ],
        ].map(([title, desc]) => (
          <article key={title} className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-fg">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{desc}</p>
          </article>
        ))}
      </section>

      <section className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-fg">What you need before publishing a listing</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-fg-muted sm:text-base">
          <li>Completed profile with account type set to Owner or Both</li>
          <li>Owner identity verification submission (reviewed by our moderation team)</li>
          <li>Payout bank account details configured cleanly inside your account</li>
          <li>Clear daytime photos, map pin location, and upfront ₹ pricing</li>
        </ul>
      </section>

      <DownloadCtaBanner />
    </main>
  );
}
