import type { Metadata, Viewport } from 'next';
import { Manrope, Sora } from 'next/font/google';
import { AnalyticsScripts, GtmNoScript } from '@/components/AnalyticsScripts';
import { BrandIntro } from '@/components/brand/BrandIntro';
import { ErrorReporter } from '@/components/ErrorReporter';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { themeInitScript } from '@/components/ThemeToggle';
import { CANONICAL_DOMAIN, SITE } from '@/lib/site';
import './globals.css';

const sora = Sora({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-sora', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-manrope', display: 'swap' });

const TITLE = 'RantWala (RentWala) – Find & Discover Rental Spaces Online';
const DESCRIPTION =
  'Discover parking spots, lockable garages, storage rooms, shops, offices, warehouses, and event spaces on RantWala (RentWala). Explore nearby spaces by location, check real availability in ₹, and manage rentals.';

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_DOMAIN),
  applicationName: SITE.fullTitleName,
  title: { default: TITLE, template: `%s · ${SITE.fullTitleName}` },
  description: DESCRIPTION,
  keywords: [
    'RantWala',
    'RentWala',
    'Rent Wala',
    'Rant Wala',
    'RentWala app',
    'RantWala app',
    'RentWala website',
    'rental spaces',
    'find rental spaces',
    'rent a space online',
    'parking space for rent',
    'commercial space for rent',
    'shop for rent',
    'office space for rent',
    'storage space for rent',
  ],
  authors: [{ name: 'RantWala' }],
  creator: 'RantWala',
  publisher: 'RantWala',
  category: 'business',
  alternates: { canonical: `${CANONICAL_DOMAIN}/` },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
      { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      { url: '/favicon-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  verification: {
    google: '7ZiIEOnYMcS5S37xD95Q7jSXdCgYaNCmoEhhvAXdlME',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    url: `${CANONICAL_DOMAIN}/`,
    siteName: SITE.fullTitleName,
    title: TITLE,
    description: DESCRIPTION,
    locale: 'en_IN',
    images: [
      {
        url: '/images/feature-graphic.png',
        width: 1024,
        height: 500,
        alt: 'RantWala (RentWala) — Find Spaces. Rent Easily.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/images/feature-graphic.png'],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8F7FF' },
    { media: '(prefers-color-scheme: dark)', color: '#100C1C' },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${sora.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <GtmNoScript />
        <AnalyticsScripts />
        <ErrorReporter source="web" />
        <BrandIntro />
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
