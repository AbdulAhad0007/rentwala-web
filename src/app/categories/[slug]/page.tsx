import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { FaqAccordion } from '@/components/FaqAccordion';
import { CATEGORIES, getCategoryBySlug } from '@/lib/catalog';
import { getPublicCategories } from '@/lib/services/marketplace';
import { breadcrumbJsonLd, buildMetadata, faqJsonLd } from '@/lib/seo';

export const revalidate = 300;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return { title: 'Category Not Found', robots: { index: false } };

  return buildMetadata({
    title: `${cat.name} for Rent`,
    description: `${cat.shortDesc} Compare nearby ${cat.name.toLowerCase()} with upfront ₹ pricing and verified availability on RantWala (RentWala).`,
    path: `/categories/${cat.slug}`,
    keywords: cat.keywords,
  });
}

async function getCategoryActiveCount(dbSlug: string): Promise<number | null> {
  const res = await getPublicCategories();
  if (res.error) return null;
  return res.data.find((r) => r.slug === dbSlug)?.active_listings ?? 0;
}

export default async function CategoryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const activeCount = await getCategoryActiveCount(cat.dbSlug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Categories', path: '/categories' },
        { name: cat.name, path: `/categories/${cat.slug}` },
      ]),
      ...(cat.faqs.length ? [faqJsonLd(cat.faqs)] : []),
    ],
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs
        items={[
          { name: 'Home', href: '/' },
          { name: 'Categories', href: '/categories' },
          { name: cat.name, href: `/categories/${cat.slug}` },
        ]}
      />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          RantWala Category · {typeof activeCount === 'number' && activeCount > 0 ? `${activeCount} active` : 'Discover nearby'}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">{cat.headline}</h1>
        <p className="mt-5 text-base leading-relaxed text-fg-muted sm:text-lg">{cat.overview}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={`/search?category=${cat.dbSlug}`} className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-pressed">
            Search {cat.name}
          </Link>
          <Link href="/download" className="inline-flex h-11 items-center rounded-xl border border-line-strong bg-surface px-5 text-sm font-bold text-fg hover:border-primary">
            Explore on Mobile Map
          </Link>
        </div>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-bold text-fg">Common use cases</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-fg-muted">
            {cat.idealFor.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-xl font-bold text-fg">What to check before booking</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-fg-muted">
            {cat.beforeBookingChecklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-bold text-fg">Tips for owners listing {cat.name.toLowerCase()}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-fg-muted">
          {cat.ownerTips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      {cat.faqs.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 font-display text-2xl font-bold text-fg">{cat.name} FAQs</h2>
          <FaqAccordion items={cat.faqs} />
        </section>
      )}

      <section className="mt-12 border-t border-line pt-8">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-fg-subtle">Other Categories</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => c.slug !== cat.slug).map((other) => (
            <Link
              key={other.slug}
              href={`/categories/${other.slug}`}
              className="rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-fg hover:border-primary hover:text-primary"
            >
              {other.name}
            </Link>
          ))}
        </div>
      </section>

      <DownloadCtaBanner />
    </main>
  );
}
