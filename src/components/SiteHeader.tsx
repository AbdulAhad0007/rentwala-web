import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { env } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';

/** Logo top-left, navigation, theme switch and profile/login top-right. */
export async function SiteHeader() {
  let signedIn = false;
  if (env.configured) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="rounded-lg focus-visible:outline-2 focus-visible:outline-primary" aria-label="RentWala home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-semibold text-fg-muted md:flex" aria-label="Main">
          <Link href="/#how-it-works" className="hover:text-fg">How it works</Link>
          <Link href="/#categories" className="hover:text-fg">Categories</Link>
          <Link href="/#owners" className="hover:text-fg">List your space</Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {signedIn ? (
            <Link
              href="/dashboard"
              aria-label="Your profile"
              className="grid size-10 place-items-center rounded-full bg-primary-soft text-primary transition hover:scale-105"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z" />
              </svg>
            </Link>
          ) : (
            <Link href="/login" className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary-pressed">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
