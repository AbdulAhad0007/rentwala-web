import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import type { Profile } from '@rentwala/shared-types';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Dashboard', robots: { index: false } };

async function signOut() {
  'use server';
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}

export default async function Dashboard() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login?next=/dashboard');

  const uid = data.user.id;
  const [{ data: profile }, listings, bookings, requests] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', uid).single<Profile>(),
    supabase.from('rental_listings').select('id', { count: 'exact', head: true }).eq('owner_id', uid).is('deleted_at', null),
    supabase.from('rental_bookings').select('id', { count: 'exact', head: true }).eq('renter_id', uid),
    supabase.from('rental_bookings').select('id', { count: 'exact', head: true }).eq('owner_id', uid).eq('status', 'pending'),
  ]);
  if (!profile?.profile_completed_at) redirect('/onboarding');

  const stats = [
    { label: 'My listings', value: listings.count ?? 0 },
    { label: 'My bookings', value: bookings.count ?? 0 },
    { label: 'Pending requests', value: requests.count ?? 0 },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-fg-subtle">Welcome back</p>
          <h1 className="font-display text-3xl font-bold">{profile.full_name}</h1>
        </div>
        <form action={signOut}>
          <button className="h-10 rounded-full border border-line-strong px-5 text-sm font-bold text-fg-muted hover:text-danger">Log out</button>
        </form>
      </div>
      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <li key={s.label} className="rounded-2xl border border-line bg-surface p-6">
            <p className="text-sm font-semibold text-fg-subtle">{s.label}</p>
            <p className="mt-2 font-display text-4xl font-bold tabular-nums">{s.value}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
