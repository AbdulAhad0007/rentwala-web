import Image from 'next/image';
import Link from 'next/link';
import { AppShowcase } from '@/components/AppShowcase';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { breadcrumbJsonLd, buildMetadata, softwareAppJsonLd } from '@/lib/seo';
import { getAppDownloadCta, SITE } from '@/lib/site';

export const metadata = buildMetadata({
  title: 'Download the RantWala (RentWala) Android App',
  description:
    'Get the official RantWala (RentWala) Android application (com.devfordevs.rentwala). View real app screens, Android release status, and Google Play access.',
  path: '/download',
  keywords: ['RentWala app', 'RantWala app', 'RentWala Android app', 'com.devfordevs.rentwala'],
});

export default function DownloadPage() {
  const cta = getAppDownloadCta();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [softwareAppJsonLd(), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Download App', path: '/download' }])],
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Download App', href: '/download' }]} />

      <section className="grid items-center gap-10 rounded-sheet border border-line bg-surface p-6 sm:p-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="inline-flex rounded-full bg-primary-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
            {cta.badge}
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
            Get the RantWala Android App
          </h1>
          <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">
            Search live spaces on the interactive map, filter by exact rental hours, message verified space owners, and
            manage bookings or listings from anywhere in India.
          </p>

          {!cta.isPublic && (
            <div className="mt-5 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm text-fg">
              <strong className="font-semibold">Current Release Status — Closed Testing:</strong> RantWala (package{' '}
              <code className="font-mono text-xs">{SITE.androidPackage}</code>) is currently undergoing Google Play
              Closed Testing prior to full public Play Store launch. Opt in via the Google Play testing link below, or{' '}
              <Link href="/contact" className="font-semibold text-primary underline">
                contact us
              </Link>{' '}
              with your Google Play email to join the tester group.
            </div>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={cta.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-white hover:bg-primary-pressed"
            >
              {cta.label}
            </a>
            <Link
              href="/features"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-line-strong bg-bg px-6 text-sm font-bold text-fg hover:border-primary"
            >
              Inspect Features
            </Link>
          </div>

          <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-line pt-5 text-xs sm:grid-cols-3">
            <div>
              <dt className="font-semibold text-fg-subtle">Platform</dt>
              <dd className="mt-1 font-bold text-fg">Android</dd>
            </div>
            <div>
              <dt className="font-semibold text-fg-subtle">Package ID</dt>
              <dd className="mt-1 font-mono font-semibold text-fg">{SITE.androidPackage}</dd>
            </div>
            <div>
              <dt className="font-semibold text-fg-subtle">Pricing Display</dt>
              <dd className="mt-1 font-bold text-fg">Indian Rupees (₹)</dd>
            </div>
          </dl>
        </div>

        <div className="mx-auto flex max-w-sm flex-col items-center gap-4 text-center">
          <Image
            src="/images/app-icon.png"
            alt="RantWala Android application icon"
            width={160}
            height={160}
            className="rounded-3xl border border-line shadow-lg"
          />
          <p className="font-display text-lg font-bold text-fg">RantWala (RentWala)</p>
          <p className="text-xs text-fg-subtle">Find Spaces. Rent Easily.</p>
        </div>
      </section>

      <section className="mt-14">
        <div className="mb-7 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Screenshots</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-fg sm:text-3xl">Inside the RantWala App</h2>
        </div>
        <AppShowcase />
      </section>
    </main>
  );
}
