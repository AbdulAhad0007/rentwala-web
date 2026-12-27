import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.brandName} — ${SITE.alternateName} Space Rentals`,
    short_name: SITE.brandName,
    description:
      'Discover and rent parking spaces, garages, storage rooms, shops, offices, warehouses, and event venues across India.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F8F7FF',
    theme_color: SITE.primaryColor,
    icons: [
      { src: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { src: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { src: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/images/app-icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  };
}
