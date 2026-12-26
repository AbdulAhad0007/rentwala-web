import type { ReactNode } from 'react';
import { Logo } from '@/components/brand/Logo';

/** Centered card used by the password pages (same look as the app's auth screens). */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-md place-items-center px-4 py-10">
      <div className="w-full rounded-sheet border border-line bg-surface p-6 shadow-xl shadow-primary/5 sm:p-8">
        <Logo size="lg" />
        <h1 className="mt-8 font-display text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-2 text-fg-muted">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </main>
  );
}

export const inputClass =
  'h-12 w-full rounded-xl border border-line bg-surface px-4 text-fg outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 aria-[invalid=true]:border-danger';
export const buttonClass =
  'flex h-12 w-full items-center justify-center rounded-2xl bg-primary font-bold text-white transition hover:bg-primary-pressed disabled:opacity-60';
