import type { NextConfig } from 'next';

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : undefined;
const supabaseCsp = supabaseHost ? `https://${supabaseHost} wss://${supabaseHost}` : 'https://*.supabase.co wss://*.supabase.co';

const CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "frame-src 'self' https://www.googletagmanager.com",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.clarity.ms https://scripts.clarity.ms",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  `img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com https://c.clarity.ms https://c.bing.com ${supabaseHost ? `https://${supabaseHost}` : 'https://*.supabase.co'}`,
  `connect-src 'self' ${supabaseCsp} https://control.msg91.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://*.clarity.ms`,
].join('; ');

const nextConfig: NextConfig = {
  images: supabaseHost
    ? {
        formats: ['image/avif', 'image/webp'],
        remotePatterns: [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/**' }],
      }
    : { formats: ['image/avif', 'image/webp'] },
  poweredByHeader: false,
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
  async redirects() {
    return [
      { source: '/privacy', destination: '/privacy-policy', permanent: true },
      { source: '/terms', destination: '/terms-and-conditions', permanent: true },
      { source: '/categories/garage', destination: '/categories/garages', permanent: true },
      { source: '/categories/shop', destination: '/categories/shops', permanent: true },
      { source: '/categories/office', destination: '/categories/offices', permanent: true },
      { source: '/categories/event-space', destination: '/categories/event-spaces', permanent: true },
      { source: '/categories/rooms', destination: '/categories/storage', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: CSP },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-XSS-Protection', value: '0' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
        ],
      },
    ];
  },
};

export default nextConfig;
