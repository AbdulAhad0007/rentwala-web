import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { getAppDownloadCta, SITE } from '@/lib/site';

export function SiteFooter() {
  const cta = getAppDownloadCta();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm leading-relaxed text-fg-muted">
              RantWala (also searched as RentWala) helps you discover and rent parking spaces, garages, storage rooms,
              shops, offices, warehouses, and event venues across India.
            </p>
            <p className="text-xs font-semibold text-fg-subtle">
              Android Package: <span className="font-mono text-fg">{SITE.androidPackage}</span>
            </p>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-fg">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-fg-muted">
              <li><Link href="/search" className="hover:text-primary">Search Spaces</Link></li>
              <li><Link href="/categories" className="hover:text-primary">All Rental Categories</Link></li>
              <li><Link href="/categories/parking" className="hover:text-primary">Parking Spaces</Link></li>
              <li><Link href="/categories/garages" className="hover:text-primary">Lockable Garages</Link></li>
              <li><Link href="/categories/storage" className="hover:text-primary">Storage &amp; Rooms</Link></li>
              <li><Link href="/categories/offices" className="hover:text-primary">Offices &amp; Workspaces</Link></li>
              <li><Link href="/categories/shops" className="hover:text-primary">Shops &amp; Retail</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-fg">Platform</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-fg-muted">
              <li><Link href="/how-it-works" className="hover:text-primary">How It Works</Link></li>
              <li><Link href="/features" className="hover:text-primary">App Features</Link></li>
              <li><Link href="/for-renters" className="hover:text-primary">For Renters</Link></li>
              <li><Link href="/for-owners" className="hover:text-primary">For Property Owners</Link></li>
              <li><Link href="/download" className="hover:text-primary">Download Android App</Link></li>
              <li><Link href="/blog" className="hover:text-primary">Rental Guides</Link></li>
              <li><Link href="/faq" className="hover:text-primary">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-fg">Company &amp; Policies</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-fg-muted">
              <li><Link href="/about" className="hover:text-primary">About RantWala</Link></li>
              <li><Link href="/safety" className="hover:text-primary">Trust &amp; Safety</Link></li>
              <li><Link href="/contact" className="hover:text-primary">Contact Support</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-primary">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-primary">Terms &amp; Conditions</Link></li>
              <li><Link href="/cancellation-policy" className="hover:text-primary">Cancellation Policy</Link></li>
              <li><Link href="/refund-policy" className="hover:text-primary">Refund Policy</Link></li>
              <li><Link href="/delete-account" className="hover:text-primary">Delete Account</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 text-xs text-fg-subtle sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {SITE.brandName} ({SITE.alternateName}) · rantwala.in · All pricing in INR (₹).</p>
          <div className="flex flex-wrap items-center gap-4">
            <a href={cta.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
              {cta.label}
            </a>
            <a href={`mailto:${SITE.supportEmail}`} className="hover:text-fg">
              {SITE.supportEmail}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
