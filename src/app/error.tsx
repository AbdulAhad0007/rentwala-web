'use client';

import Link from 'next/link';

export default function GlobalRouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="rounded-full bg-danger/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-danger">Error</p>
      <h1 className="mt-4 font-display text-3xl font-bold text-fg">Something went wrong</h1>
      <p className="mt-3 text-sm text-fg-muted sm:text-base">
        We could not finish loading this page right now. Try refreshing below or return home.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-pressed"
        >
          Try Again
        </button>
        <Link href="/" className="inline-flex h-11 items-center rounded-xl border border-line-strong bg-surface px-5 text-sm font-bold text-fg">
          Homepage
        </Link>
      </div>
    </main>
  );
}
