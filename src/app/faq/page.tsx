import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { FaqAccordion } from '@/components/FaqAccordion';
import { FAQS } from '@/lib/faq';
import { breadcrumbJsonLd, buildMetadata, faqJsonLd } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Frequently Asked Questions (FAQ)',
  description:
    'Answers to common questions about RantWala (RentWala): how space discovery works, listing property, booking availability, offline reliability, and support.',
  path: '/faq',
  keywords: ['RantWala FAQ', 'RentWala questions', 'space rental FAQ India'],
});

const GROUPS = ['General', 'Finding & Booking', 'Listing Spaces', 'App & Technical'] as const;

export default function FaqPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [faqJsonLd([...FAQS]), breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }])],
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'FAQ', href: '/faq' }]} />

      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Help Center</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-4 text-base text-fg-muted sm:text-lg">
          Clear answers about finding spaces, listing property, availability rules, and offline stability on RantWala
          (RentWala).
        </p>
      </div>

      <div className="mt-10 space-y-10">
        {GROUPS.map((group) => {
          const groupFaqs = FAQS.filter((f) => f.category === group);
          return (
            <section key={group}>
              <h2 className="mb-4 font-display text-xl font-bold text-fg">{group}</h2>
              <FaqAccordion items={groupFaqs} />
            </section>
          );
        })}
      </div>

      <div className="mt-12 rounded-2xl border border-line bg-surface p-6 text-center">
        <p className="font-display text-lg font-bold text-fg">Still have a question?</p>
        <p className="mt-1 text-sm text-fg-muted">Send a message directly to the RantWala support team.</p>
        <Link href="/contact" className="mt-4 inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-bold text-white hover:bg-primary-pressed">
          Contact Support
        </Link>
      </div>

      <DownloadCtaBanner />
    </main>
  );
}
