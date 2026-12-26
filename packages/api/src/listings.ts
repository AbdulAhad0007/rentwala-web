import type { SearchParamsInput, ListingDraft } from '@rentwala/validation';
import { searchParamsSchema } from '@rentwala/validation';
import type {
  AvailabilityCheck,
  Category,
  Listing,
  ListingDetail,
  ListingSearchResult,
} from '@rentwala/shared-types';
import { unwrap, unwrapRequired, toIso, type RentWalaClient } from './client';

export async function searchListings(sb: RentWalaClient, input: SearchParamsInput): Promise<ListingSearchResult[]> {
  const p = searchParamsSchema.parse(input);
  const res = await sb.rpc('search_listings', {
    p_lat: p.lat,
    p_lng: p.lng,
    p_radius_m: p.radius_m,
    p_start: toIso(p.start_at),
    p_end: toIso(p.end_at),
    p_duration_minutes: p.duration_minutes ?? null,
    p_category_ids: p.category_ids?.length ? p.category_ids : null,
    p_min_price_paise: p.min_price_paise ?? null,
    p_max_price_paise: p.max_price_paise ?? null,
    p_query: p.query || null,
    p_limit: p.limit,
    p_offset: p.offset,
  });
  return unwrap(res) ?? [];
}

export async function getListing(sb: RentWalaClient, id: string): Promise<ListingDetail | null> {
  const detail: ListingDetail | null = unwrap(await sb.rpc('get_listing', { p_listing: id }));
  if (!detail) return detail;
  // Area size lives on the row (RLS: public for active listings, owner/staff otherwise).
  const { data: area } = await sb
    .from('rental_listings')
    .select('area_size, area_unit')
    .eq('id', id)
    .maybeSingle<{ area_size: number | string | null; area_unit: string | null }>();
  return { ...detail, area_size: area?.area_size != null ? Number(area.area_size) : null, area_unit: area?.area_unit ?? null };
}

export async function checkAvailability(
  sb: RentWalaClient,
  listingId: string,
  start: Date,
  end: Date,
): Promise<AvailabilityCheck> {
  return unwrapRequired(
    await sb.rpc('check_listing_availability', {
      p_listing: listingId,
      p_start: start.toISOString(),
      p_end: end.toISOString(),
    }),
  );
}

export async function getBusyPeriods(sb: RentWalaClient, listingId: string, from: Date, to: Date) {
  const res = await sb.rpc('get_listing_busy_periods', {
    p_listing: listingId,
    p_from: from.toISOString(),
    p_to: to.toISOString(),
  });
  return (unwrap(res) ?? []) as { start_at: string; end_at: string; kind: 'booked' | 'blocked' }[];
}

export async function getCategories(sb: RentWalaClient): Promise<Category[]> {
  return unwrap(await sb.rpc('get_categories_with_counts')) ?? [];
}

// ---------------------------------------------------------------- owner side

export type MyListing = Listing & { cover_image_path: string | null; image_count: number };

/** All of the owner's listings (no limit on how many), with the cover photo for thumbnails. */
export async function getMyListings(sb: RentWalaClient, ownerId: string): Promise<MyListing[]> {
  const res = await sb
    .from('rental_listings')
    .select('*, rental_images(storage_path, position, created_at)')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });
  type Row = Listing & { rental_images: { storage_path: string; position: number; created_at: string }[] | null };
  return ((unwrap(res) ?? []) as Row[]).map(({ rental_images, ...l }) => {
    const imgs = [...(rental_images ?? [])].sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at));
    return { ...l, cover_image_path: imgs[0]?.storage_path ?? null, image_count: imgs.length };
  });
}

/**
 * Creates or updates a draft listing with its private location and weekly hours.
 * Photos are uploaded separately (see storage.ts) because they need the listing id.
 */
export async function saveListingDraft(
  sb: RentWalaClient,
  ownerId: string,
  draft: ListingDraft,
  existingId?: string,
): Promise<string> {
  const row = {
    owner_id: ownerId,
    category_id: draft.category_id,
    title: draft.title,
    description: draft.description,
    locality: draft.locality,
    city: draft.city,
    state: draft.state,
    postal_code: draft.postal_code,
    show_exact_location: draft.show_exact_location,
    price_hour_paise: draft.price_hour ?? null,
    price_day_paise: draft.price_day ?? null,
    price_week_paise: draft.price_week ?? null,
    price_month_paise: draft.price_month ?? null,
    min_duration_minutes: draft.min_duration_minutes,
    max_duration_minutes: draft.max_duration_minutes ?? null,
    available_from: toIso(draft.available_from),
    available_until: toIso(draft.available_until),
    timezone: draft.timezone,
    amenities: draft.amenities,
    rules: draft.rules ?? null,
    restrictions: draft.restrictions ?? null,
    area_size: draft.area_size ?? null,
    area_unit: draft.area_size != null ? (draft.area_unit ?? null) : null,
  };

  let id = existingId;
  if (id) {
    const { owner_id: _owner, ...update } = row;
    unwrap(await sb.from('rental_listings').update(update).eq('id', id));
  } else {
    const created = unwrapRequired(await sb.from('rental_listings').insert(row).select('id').single<{ id: string }>());
    id = created.id;
  }

  // Not .upsert(): PostgREST's ON CONFLICT DO UPDATE also SETs listing_id, and clients
  // have no UPDATE privilege on that column, so Postgres rejects every upsert (42501
  // "permission denied") — even the first insert. Update first, insert when missing.
  const privateRow = {
    location: `SRID=4326;POINT(${draft.location.lng} ${draft.location.lat})`,
    address_line1: draft.address_line1,
    address_line2: draft.address_line2 ?? null,
    landmark: draft.landmark ?? null,
    access_instructions: draft.access_instructions ?? null,
  };
  const updated = unwrap(
    await sb.from('rental_listing_private').update(privateRow).eq('listing_id', id).select('listing_id'),
  ) as { listing_id: string }[] | null;
  if (!updated?.length) {
    unwrap(await sb.from('rental_listing_private').insert({ listing_id: id, ...privateRow }));
  }

  unwrap(await sb.from('rental_availability').delete().eq('listing_id', id));
  if (draft.weekly_hours.length) {
    unwrap(
      await sb.from('rental_availability').insert(
        draft.weekly_hours.map((w) => ({
          listing_id: id,
          weekday: w.weekday,
          start_time: w.start_time,
          end_time: w.end_time === '24:00' ? '24:00:00' : w.end_time,
        })),
      ),
    );
  }
  return id;
}

export const submitListing = async (sb: RentWalaClient, id: string): Promise<Listing> =>
  unwrapRequired(await sb.rpc('submit_listing', { p_listing: id }));

export const setListingPaused = async (sb: RentWalaClient, id: string, paused: boolean): Promise<Listing> =>
  unwrapRequired(await sb.rpc('set_listing_paused', { p_listing: id, p_paused: paused }));

export const relistListing = async (sb: RentWalaClient, id: string, until: Date): Promise<Listing> =>
  unwrapRequired(await sb.rpc('relist_listing', { p_listing: id, p_available_until: until.toISOString() }));

export const deleteListing = async (sb: RentWalaClient, id: string): Promise<void> => {
  unwrap(await sb.rpc('delete_listing', { p_listing: id }));
};

export async function reportTarget(
  sb: RentWalaClient,
  reporterId: string,
  target: { type: 'listing' | 'user' | 'review' | 'booking'; id: string },
  reason: string,
  details?: string,
) {
  unwrap(
    await sb.from('reports').insert({
      reporter_id: reporterId,
      target_type: target.type,
      target_id: target.id,
      reason,
      details: details ?? null,
    }),
  );
}
