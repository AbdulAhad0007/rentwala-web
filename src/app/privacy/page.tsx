import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy · RentWala',
  description: 'How RentWala collects, uses, and protects your personal information.',
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-14 text-fg">
      <p className="text-xs font-bold uppercase tracking-wider text-primary">Legal</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">Privacy Policy</h1>
      <p className="mt-2 text-sm text-fg-subtle">Last updated: December 10, 2026 · Applies to RentWala (Android, iOS, and Web)</p>

      <div className="mt-8 space-y-6 text-base leading-relaxed text-fg-muted">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">1. Information We Collect</h2>
          <p>
            When you create an account or use RentWala, we collect information you provide directly: your full name,
            email address, mobile phone number, address details, profile photo, and—if you list spaces as an owner—listing
            photos, property location, verification documents (such as government ID or property proof), and payout bank
            details.
          </p>
          <p>
            With your permission, we also access your device location to show nearby rentable spaces on the map and
            provide turn-by-turn directions, and camera/photo library access when you upload profile or listing photos.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">2. How We Use Your Information</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>To create and authenticate your account (including email/password and SMS OTP verification).</li>
            <li>To display nearby spaces on the map, calculate booking quotes, and process booking requests.</li>
            <li>To verify space owners before listings go live and facilitate owner payouts.</li>
            <li>To enable in-app chat between renters and owners and send booking/account notifications.</li>
            <li>To prevent fraud, enforce our Terms of Service, and maintain platform security.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">3. Data Sharing &amp; Storage</h2>
          <p>
            We do not sell your personal data. Exact listing addresses and contact phone numbers are shared with the
            other party only after a booking is confirmed. Your data is stored securely using Supabase infrastructure
            with encryption in transit (HTTPS/TLS) and row-level access controls.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">4. Account &amp; Data Deletion</h2>
          <p>
            You can delete your account and personal data at any time directly inside the RentWala app under{' '}
            <strong className="text-fg">Settings → Delete account</strong>, or follow the instructions on our{' '}
            <Link href="/delete-account" className="font-semibold text-primary underline">
              Account &amp; Data Deletion
            </Link>{' '}
            page.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-fg">5. Contact</h2>
          <p>
            For privacy questions or data requests, contact the RentWala support team at{' '}
            <a href="mailto:ahadabdul9976@gmail.com" className="font-semibold text-primary underline">
              ahadabdul9976@gmail.com
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
