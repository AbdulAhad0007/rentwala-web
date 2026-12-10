import type { Metadata } from 'next';
import { Logo } from '@/components/brand/Logo';
import { profile as profileApi } from '@rentwala/api';
import { createClient } from '@/lib/supabase/server';
import { GoogleButton } from './GoogleButton';
import { PhoneLogin } from './PhoneLogin';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const target = next?.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
  // Admin switch: phone OTP login is offered only while sms_otp_enabled is ON.
  const smsEnabled = await profileApi.isSmsOtpEnabled(await createClient()).catch(() => false);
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
          <GoogleButton next={target} />
        </div>
        {smsEnabled && (
          <>
            <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-fg-subtle">
              <span className="h-px flex-1 bg-line" />or log in with mobile OTP<span className="h-px flex-1 bg-line" />
            </div>
            <PhoneLogin next={target} />
            <p className="mt-3 text-xs text-fg-subtle">Works for accounts whose mobile number is already verified.</p>
          </>
        )}
      </div>
    </main>
  );
}
