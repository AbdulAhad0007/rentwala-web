import Link from 'next/link';
import { listings } from '@rentwala/api';
import type { Category } from '@rentwala/shared-types';
import { LogoMark } from '@/components/brand/Logo';
import { env } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';

export const revalidate = 300;

async function getCategories(): Promise<{ data: Category[]; error: boolean }> {
  if (!env.configured) return { data: [], error: true };
  try {
    const supabase = await createClient();
    return { data: await listings.getCategories(supabase), error: false };
  } catch {
    return { data: [], error: true };
  }
}

const STEPS = [
  { t: 'Search the map', d: 'Pick a place and how long you need — 1 hour, a day, a week or custom dates.' },
  { t: 'Request to book', d: 'See the real price upfront. The owner approves your request.' },
  { t: 'Pay & access', d: 'Your booking is confirmed only after secure payment. Address details unlock then.' },
];

export default async function Home() {
  const { data: categories, error } = await getCategories();

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 right-[-10%] size-[36rem] rounded-full bg-primary/15 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:grid-cols-[1.2fr_1fr] md:py-28">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              Made for India · Prices in ₹
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-fg md:text-6xl">
              Unused space nearby,<br />
              <span className="text-primary">rented by the hour.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-fg-muted">
              Parking, garages, storage, shops and workspaces — discover what is genuinely available on a live map, or earn from the space you are not using.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="inline-flex h-12 items-center rounded-2xl bg-primary px-6 font-bold text-white shadow-lg shadow-primary/25 transition hover:bg-primary-pressed">
                Find a space
              </Link>
              <Link href="#owners" className="inline-flex h-12 items-center rounded-2xl border border-line-strong bg-surface px-6 font-bold text-fg transition hover:border-primary">
                List your space
              </Link>
            </div>
          </div>
          <div className="relative mx-auto grid aspect-square w-full max-w-sm place-items-center rounded-sheet border border-line bg-surface shadow-2xl shadow-primary/10">
            <div className="absolute inset-6 rounded-[1.5rem] bg-[radial-gradient(circle_at_30%_20%,var(--rw-primary-soft),transparent_60%)]" />
            <LogoMark className="relative h-40 w-auto drop-shadow-xl" />
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-3xl font-bold tracking-tight">Popular categories</h2>
        {error ? (
          <p className="mt-6 rounded-2xl border border-line bg-surface p-6 text-fg-muted">Categories could not be loaded right now.</p>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.map((c) => (
              <li key={c.id} className="rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-primary">
                <p className="font-display text-lg font-semibold">{c.name}</p>
                <p className="mt-1 text-sm text-fg-subtle">
                  {c.active_listings ? `${c.active_listings} available` : 'Be the first to list'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-3xl font-bold tracking-tight">How it works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="rounded-2xl border border-line bg-surface p-6">
              <span className="grid size-9 place-items-center rounded-full bg-primary text-sm font-bold text-white">{i + 1}</span>
              <p className="mt-4 font-display text-lg font-semibold">{s.t}</p>
              <p className="mt-2 text-fg-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="owners" className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-sheet bg-gradient-to-br from-[#64748B] to-[#334155] p-10 text-white md:p-14">
          <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Have an empty garage or shop?</h2>
          <p className="mt-4 max-w-2xl text-white/80">
            Set your own hourly, daily or monthly price and availability. Every owner and listing is verified by our team before going live.
          </p>
          <Link href="/login" className="mt-8 inline-flex h-12 items-center rounded-2xl bg-white px-6 font-bold text-[#0F172A]">
            Start listing
          </Link>
        </div>
      </section>

      <footer className="border-t border-line py-10 text-center text-sm text-fg-subtle">
        <div className="flex flex-wrap items-center justify-center gap-6">
          <span>© {new Date().getFullYear()} RentWala</span>
          <Link href="/privacy" className="hover:text-fg">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-fg">Terms of Service</Link>
          <Link href="/delete-account" className="hover:text-fg">Delete Account</Link>
        </div>
      </footer>
    </main>
  );
}
