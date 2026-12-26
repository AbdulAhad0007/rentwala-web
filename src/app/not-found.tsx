import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page Not Found',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-fg md:text-5xl">Space or page not found</h1>
      <p className="mt-4 max-w-md text-base text-fg-muted">
        The link you opened does not exist or may have moved. Explore rental categories, search spaces, or return to the
        RantWala homepage.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-pressed">
          Go to Homepage
        </Link>
        <Link href="/categories" className="inline-flex h-11 items-center rounded-xl border border-line-strong bg-surface px-5 text-sm font-bold text-fg hover:border-primary">
          Browse Categories
        </Link>
        <Link href="/search" className="inline-flex h-11 items-center rounded-xl border border-line-strong bg-surface px-5 text-sm font-bold text-fg hover:border-primary">
          Search Spaces
        </Link>
      </div>
    </main>
  );
}
