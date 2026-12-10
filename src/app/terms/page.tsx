import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service · RentWala',
  description: 'Terms and conditions for using the RentWala space rental marketplace.',
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-14 text-fg">
      <p className="text-xs font-bold uppercase tracking-wider text-primary">Legal</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">Terms of Service</h1>
      <p className="mt-2 text-sm text-fg-subtle">Last updated: December 10, 2026 · RentWala</p>

      <div className="mt-8 space-y-6 text-base leading-relaxed text-fg-muted">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">1. Platform Overview</h2>
          <p>
            RentWala connects space owners (&ldquo;Rent-posters&rdquo;) with individuals or businesses looking to rent
            spaces (&ldquo;Rent-seekers&rdquo;) by the hour, day, week, or month—including parking, garages, storage,
            shops, and workspaces.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">2. Accounts &amp; Verification</h2>
          <p>
            You must provide accurate information when creating an account. Space owners may be required to complete
            identity and property verification before publishing listings on the live map.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">3. Bookings, Pricing &amp; Cancellations</h2>
          <p>
            Upfront pricing is displayed in Indian Rupees (₹) before you submit a booking request. Bookings are subject
            to owner approval and applicable payment confirmation. Both parties agree to respect booking hours, space
            rules, and local laws.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">4. Prohibited Conduct</h2>
          <p>
            Users may not post misleading listings, use spaces for unlawful activities, bypass platform safety checks, or
            harass other users. Accounts violating these terms may be suspended or removed.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">5. Privacy &amp; Account Deletion</h2>
          <p>
            Your use of RentWala is also governed by our{' '}
            <Link href="/privacy" className="font-semibold text-primary underline">
              Privacy Policy
            </Link>
            . You can remove your account at any time via{' '}
            <Link href="/delete-account" className="font-semibold text-primary underline">
              Account &amp; Data Deletion
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
