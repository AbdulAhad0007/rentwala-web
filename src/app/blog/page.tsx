import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { BLOG_POSTS } from '@/lib/blog';
import { breadcrumbJsonLd, buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Rental Guides & Blog',
  description:
    'Practical guides from RantWala (RentWala) on renting parking, storage, shops, and workspaces online and listing unused spaces safely.',
  path: '/blog',
  keywords: ['space rental guides', 'parking rental tips', 'commercial space checklist', 'RantWala blog'],
});

export default function BlogIndexPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }])],
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Rental Guides', href: '/blog' }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Rental Guides</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
          Practical guides for renters &amp; property owners
        </h1>
        <p className="mt-4 text-base text-fg-muted sm:text-lg">
          Checklists and step-by-step advice for finding the right space or preparing your property for short-term and
          monthly bookings.
        </p>
      </div>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        {BLOG_POSTS.map((post) => (
          <article key={post.slug} className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition hover:border-primary">
            <div>
              <div className="flex items-center gap-3 text-xs font-semibold text-primary">
                <span>{post.categoryTag}</span>
                <span aria-hidden="true">·</span>
                <span className="text-fg-subtle">{post.readTimeMinutes} min read</span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold text-fg">
                <Link href={`/blog/${post.slug}`} className="hover:text-primary">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{post.description}</p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-fg-subtle">
              <span>{post.author}</span>
              <time dateTime={post.publishedAt}>{post.publishedAt}</time>
            </div>
          </article>
        ))}
      </section>

      <DownloadCtaBanner />
    </main>
  );
}
