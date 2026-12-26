import type { NextConfig } from 'next';

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : undefined;
const mediaCdnHost = process.env.NEXT_PUBLIC_MEDIA_CDN_URL ? new URL(process.env.NEXT_PUBLIC_MEDIA_CDN_URL).hostname : undefined;
const awsApiHost = process.env.AWS_API_BASE_URL ? new URL(process.env.AWS_API_BASE_URL).hostname : undefined;

const imgOrigins = [
  supabaseHost ? `https://${supabaseHost}` : 'https://*.supabase.co',
  ...(mediaCdnHost ? [`https://${mediaCdnHost}`] : []),
].join(' ');

const connectOrigins = [
  supabaseHost ? `https://${supabaseHost} wss://${supabaseHost}` : 'https://*.supabase.co wss://*.supabase.co',
  ...(awsApiHost ? [`https://${awsApiHost}`] : []),
  'https://control.msg91.com',
].join(' ');

const CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  `img-src 'self' data: blob: ${imgOrigins}`,
  `connect-src 'self' ${connectOrigins}`,
].join('; ');

const remotePatterns: NonNullable<NextConfig['images']>['remotePatterns'] = [];
if (supabaseHost) remotePatterns.push({ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/**' });
if (mediaCdnHost) remotePatterns.push({ protocol: 'https', hostname: mediaCdnHost, pathname: '/**' });

const nextConfig: NextConfig = {
  // Set NEXT_OUTPUT=standalone in AWS Docker/ECS/App Runner builds.
  ...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' } : {}),
  transpilePackages: ['@rentwala/api', '@rentwala/constants', '@rentwala/shared-types', '@rentwala/utils', '@rentwala/validation'],
  images: remotePatterns.length ? { remotePatterns } : undefined,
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
