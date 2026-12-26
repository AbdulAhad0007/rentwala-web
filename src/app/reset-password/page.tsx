import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthCard, buttonClass } from '@/components/AuthCard';
import { hashToken, isTokenShape } from '@/lib/passwordReset';
import { createAdminClient } from '@/lib/supabase/admin';
import { ResetForm } from './ResetForm';

export const metadata: Metadata = { title: 'Reset password', robots: { index: false } };
export const dynamic = 'force-dynamic';

const MESSAGES: Record<string, string> = {
  expired: 'This link has expired. Reset links work for 10 minutes only.',
  used: 'This link has already been used.',
  invalid: 'This link is not valid.',
};

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  let status = 'invalid';
  if (isTokenShape(token)) {
    const { data } = await createAdminClient().rpc('pw_reset_check', { p_token_hash: hashToken(token) });
    status = (data as string | null) ?? 'invalid';
  }

  if (status !== 'valid' || !token) {
    return (
      <AuthCard title="Link not usable" subtitle={MESSAGES[status] ?? MESSAGES.invalid}>
        <Link href="/forgot-password" className={buttonClass}>Send me a new link</Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Set a new password" subtitle="Choose a password you haven't used before. At least 8 characters with a letter and a number.">
      <ResetForm token={token} />
    </AuthCard>
  );
}
