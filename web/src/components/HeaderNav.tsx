'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';

const NAV_LINKS = [
  { href: '/categories', label: 'Categories' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/features', label: 'Features' },
  { href: '/download', label: 'Download App' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
] as const;

export function HeaderNav() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const open = openForPath === pathname;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenForPath(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link
          href="/"
          className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
          aria-label="RantWala home"
        >
          <Logo />
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-semibold text-fg-muted lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-2 py-1 transition hover:text-fg focus-visible:outline-2 focus-visible:outline-primary ${
                  active ? 'bg-primary-soft text-primary' : ''
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search spaces"
            className="hidden h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-semibold text-fg-muted transition hover:border-primary hover:text-fg sm:inline-flex"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <span className="hidden md:inline">Search</span>
          </Link>
          <ThemeToggle />
          <Link
            href="/download"
            className="hidden h-10 items-center rounded-full bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary-pressed sm:inline-flex"
          >
            Get App
          </Link>
          <button
            type="button"
            onClick={() => setOpenForPath((p) => (p === pathname ? null : pathname))}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid size-10 place-items-center rounded-full border border-line bg-surface text-fg lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              {open ? (
                <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-line bg-surface px-4 py-4 lg:hidden"
        >
          <div className="mx-auto grid max-w-6xl gap-1">
            <Link href="/search" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-fg hover:bg-surface-muted">
              Search Spaces
            </Link>
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    active ? 'bg-primary-soft text-primary' : 'text-fg hover:bg-surface-muted'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link href="/for-renters" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-fg-muted hover:bg-surface-muted">
              For Renters
            </Link>
            <Link href="/for-owners" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-fg-muted hover:bg-surface-muted">
              For Property Owners
            </Link>
            <Link href="/blog" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-fg-muted hover:bg-surface-muted">
              Rental Guides
            </Link>
            <div className="mt-2 border-t border-line pt-3">
              <Link
                href="/download"
                className="flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-bold text-white hover:bg-primary-pressed"
              >
                Get the RantWala App
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
