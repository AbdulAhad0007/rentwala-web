import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import type { Profile } from '@rentwala/shared-types';
import { createClient } from '@/lib/supabase/server';
import { OnboardingForm } from './OnboardingForm';

export const metadata: Metadata = { title: 'Complete your profile', robots: { index: false } };

export default async function OnboardingPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login?next=/onboarding');
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).single<Profile>();
  if (!profile) redirect('/login?error=profile');
  if (profile.profile_completed_at) redirect('/dashboard');

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-3xl font-bold">Complete your profile</h1>
      <p className="mt-2 text-fg-muted">Required before you can book or list a space.</p>
      <div className="mt-8 rounded-sheet border border-line bg-surface p-6 md:p-8">
        <OnboardingForm initial={profile} />
      </div>
    </main>
  );
}
