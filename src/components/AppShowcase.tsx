import { OptimizedImage } from '@/components/OptimizedImage';

export const APP_SCREENSHOTS = [
  {
    src: '/images/screenshot-explore.png',
    title: 'Explore Map',
    alt: 'RantWala Android Explore Map showing live parking and workspace pins with prices in rupees',
  },
  {
    src: '/images/screenshot-search.png',
    title: 'Search & Duration Filters',
    alt: 'RantWala duration filters and search list for parking, offices, storage, and shops',
  },
  {
    src: '/images/screenshot-details.png',
    title: 'Listing Details',
    alt: 'RantWala listing screen displaying hourly, daily, and weekly rates alongside availability',
  },
  {
    src: '/images/screenshot-rents.png',
    title: 'My Rents Dashboard',
    alt: 'RantWala My Rents tab showing My Listings, My Bookings, and Requests management',
  },
  {
    src: '/images/screenshot-chats.png',
    title: 'In-App Chat',
    alt: 'RantWala Chats inbox for messaging verified space owners directly inside the app',
  },
  {
    src: '/images/screenshot-settings.png',
    title: 'Appearance & Notifications',
    alt: 'RantWala Settings screen with notification toggles and Light, Dark, or System appearance',
  },
] as const;

export function AppShowcase({ limit }: { limit?: number }) {
  const shots = limit ? APP_SCREENSHOTS.slice(0, limit) : APP_SCREENSHOTS;

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {shots.map((shot) => (
        <figure
          key={shot.src}
          className="overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-sm transition hover:border-primary/50"
        >
          <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-surface-muted">
            <OptimizedImage
              src={shot.src}
              alt={shot.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
              telemetryBucket="web-showcase"
            />
          </div>
          <figcaption className="mt-3 text-center font-display text-sm font-semibold text-fg">{shot.title}</figcaption>
        </figure>
      ))}
    </div>
  );
}
