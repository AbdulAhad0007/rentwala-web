import Link from 'next/link';
import { getAppDownloadCta } from '@/lib/site';

export function DownloadCtaBanner() {
  const cta = getAppDownloadCta();

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 md:py-20">
      <div className="rounded-sheet bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] p-8 text-white shadow-xl shadow-primary/20 md:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_auto]">
          <div>
            <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              {cta.badge}
            </p>
            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight md:text-4xl">
              Discover nearby spaces or list your unused space with RantWala
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">
              Browse live listings on the Android map, compare upfront ₹ pricing by hour, day, week, or month, and chat
              directly inside RantWala.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={cta.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-bold text-[#5B21B6] transition hover:bg-white/90"
            >
              {cta.label}
            </a>
            <Link
              href="/download"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/35 px-6 text-sm font-bold text-white transition hover:bg-white/10"
            >
              View App Details
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
