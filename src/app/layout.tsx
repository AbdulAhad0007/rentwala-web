import type { Metadata, Viewport } from 'next';
import { Manrope, Sora } from 'next/font/google';
import { BrandIntro } from '@/components/brand/BrandIntro';
import { ErrorReporter } from '@/components/ErrorReporter';
import { SiteHeader } from '@/components/SiteHeader';
import { themeInitScript } from '@/components/ThemeToggle';
import { env } from '@/lib/env';
import './globals.css';

const sora = Sora({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-sora', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-manrope', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: 'RentWala — Rent space near you, by the hour', template: '%s · RentWala' },
  description:
    'Find parking, garages, storage, shops and workspaces available near you — by the hour, day or week. List your unused space and earn.',
  openGraph: { type: 'website', siteName: 'RentWala', locale: 'en_IN' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8F7FC' },
    { media: '(prefers-color-scheme: dark)', color: '#100D19' },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${sora.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh">
        <ErrorReporter source="web" />
        <BrandIntro />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
