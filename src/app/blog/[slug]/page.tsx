import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCtaBanner } from '@/components/DownloadCtaBanner';
import { BLOG_POSTS, getBlogPostBySlug } from '@/lib/blog';
import { getCategoryBySlug } from '@/lib/catalog';
import { breadcrumbJsonLd, buildMetadata, canonical, organizationJsonLd } from '@/lib/seo';

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: 'Article Not Found', robots: { index: false } };

  return buildMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    type: 'article',
    keywords: post.keywords,
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  });
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const url = canonical(`/blog/${post.slug}`);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      organizationJsonLd(),
      breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Rental Guides', path: '/blog' },
        { name: post.title, path: `/blog/${post.slug}` },
      ]),
      {
        '@type': 'Article',
        headline: post.title,
        description: post.description,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        mainEntityOfPage: url,
        author: { '@type': 'Organization', name: post.author },
        publisher: { '@type': 'Organization', name: 'RantWala' },
      },
    ],
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs
        items={[
          { name: 'Home', href: '/' },
          { name: 'Rental Guides', href: '/blog' },
          { name: post.categoryTag, href: `/blog/${post.slug}` },
        ]}
      />

      <article>
        <header className="border-b border-line pb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">{post.categoryTag}</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">{post.title}</h1>
          <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">{post.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-semibold text-fg-subtle">
            <span>By {post.author}</span>
            <time dateTime={post.publishedAt}>Published {post.publishedAt}</time>
            <span>{post.readTimeMinutes} min read</span>
          </div>
        </header>

        <div className="mt-8 space-y-8">
          {post.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-display text-xl font-bold text-fg sm:text-2xl">{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="text-base leading-relaxed text-fg-muted">
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-fg-muted">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <aside className="mt-10 rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-fg-subtle">Related Categories</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {post.relatedCategories.map((cSlug) => {
              const cat = getCategoryBySlug(cSlug);
              if (!cat) return null;
              return (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="rounded-full border border-line bg-bg px-4 py-2 text-xs font-semibold text-fg hover:border-primary hover:text-primary"
                >
                  {cat.name} →
                </Link>
              );
            })}
          </div>
        </aside>
      </article>

      <DownloadCtaBanner />
    </main>
  );
}
