import type { Metadata } from 'next';
import { Logo } from '@/components/brand/Logo';
import { GoogleButton } from './GoogleButton';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <main className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-md place-items-center px-4">
      <div className="w-full rounded-sheet border border-line bg-surface p-8 shadow-xl shadow-primary/5">
        <Logo size="lg" />
        <h1 className="mt-8 font-display text-2xl font-bold">Welcome to RentWala</h1>
        <p className="mt-2 text-fg-muted">Sign in to book spaces or list your own. You will verify your phone number next.</p>
        {error && (
          <p role="alert" className="mt-6 rounded-xl bg-danger/10 p-3 text-sm text-danger">
            Sign-in failed. Please try again.
          </p>
        )}
        <div className="mt-8">
          <GoogleButton next={next?.startsWith('/') ? next : '/dashboard'} />
        </div>
      </div>
    </main>
  );
}
