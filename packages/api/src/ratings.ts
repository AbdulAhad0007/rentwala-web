import type { OwnerRating, PublicUserProfile } from '@rentwala/shared-types';
import { ApiError, unwrap, unwrapRequired, type RentWalaClient } from './client';

/** Public profile of any active user, with rating summary and the viewer's own rating. */
export async function getPublicProfile(sb: RentWalaClient, userId: string): Promise<PublicUserProfile | null> {
  const p = unwrap(await sb.rpc('get_public_profile', { p_user: userId })) as PublicUserProfile | null;
  return p ? { ...p, rating_avg: p.rating_avg != null ? Number(p.rating_avg) : null } : null;
}

/** Rate a rent-poster 1–5 stars (rating again replaces the earlier rating). */
export async function rateOwner(sb: RentWalaClient, ownerId: string, rating: number, comment?: string): Promise<OwnerRating> {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ApiError({ code: 'invalid', message: 'Pick 1 to 5 stars', retryable: false }, null);
  }
  return unwrapRequired<OwnerRating>(await sb.rpc('rate_owner', { p_owner: ownerId, p_rating: rating, p_comment: comment ?? null }));
}

export async function getOwnerRatings(sb: RentWalaClient, ownerId: string, limit = 20): Promise<OwnerRating[]> {
  return (
    unwrap(await sb.from('owner_ratings').select('*').eq('owner_id', ownerId).order('updated_at', { ascending: false }).limit(limit)) ?? []
  );
}

export type PublicListingCard = {
  id: string;
  title: string;
  locality: string | null;
  city: string | null;
  price_hour_paise: number | null;
  price_day_paise: number | null;
  price_week_paise: number | null;
  price_month_paise: number | null;
  cover_image_path: string | null;
};

/** Active listings of a user, for their public profile. */
export async function getUserActiveListings(sb: RentWalaClient, userId: string): Promise<PublicListingCard[]> {
  const res = await sb
    .from('rental_listings')
    .select('id, title, locality, city, price_hour_paise, price_day_paise, price_week_paise, price_month_paise, rental_images(storage_path, position)')
    .eq('owner_id', userId)
    .eq('status', 'active')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(50);
  type Row = Omit<PublicListingCard, 'cover_image_path'> & { rental_images: { storage_path: string; position: number }[] | null };
  return ((unwrap(res) ?? []) as Row[]).map(({ rental_images, ...l }) => ({
    ...l,
    cover_image_path: [...(rental_images ?? [])].sort((a, b) => a.position - b.position)[0]?.storage_path ?? null,
  }));
}
