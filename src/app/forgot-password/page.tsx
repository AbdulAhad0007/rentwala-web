import type { Metadata } from 'next';
import { AuthCard } from '@/components/AuthCard';
import { ForgotForm } from './ForgotForm';

export const metadata: Metadata = { title: 'Forgot password', robots: { index: false } };

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ email?: string; expired?: string }> }) {
  const { email, expired } = await searchParams;
  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter the email you signed up with. We'll email you a link to set a new password. The link works for 10 minutes."
    >
      {expired && (
        <p role="alert" className="mb-5 rounded-xl bg-warning/15 p-3 text-sm text-fg">Your reset link expired or was already used. Request a new one below.</p>
      )}
      <ForgotForm initialEmail={typeof email === 'string' ? email : ''} />
    </AuthCard>
  );
}
