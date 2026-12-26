import { bookingRequestSchema, type BookingRequestInput } from '@rentwala/validation';
import type { Booking, BookingMessage, BookingStatusHistory, BookingWithListing, Review } from '@rentwala/shared-types';
import type { BookingStatus } from '@rentwala/constants';
import { unwrap, unwrapRequired, type RentWalaClient } from './client';

const BOOKING_WITH_LISTING = '*, listing:rental_listings!rental_bookings_listing_id_fkey(id, title, locality, city)';

export async function requestBooking(sb: RentWalaClient, input: BookingRequestInput): Promise<Booking> {
  const b = bookingRequestSchema.parse(input);
  return unwrapRequired(
    await sb.rpc('create_booking_request', {
      p_listing: b.listing_id,
      p_start: b.start_at.toISOString(),
      p_end: b.end_at.toISOString(),
      p_message: b.message ?? null,
    }),
  );
}

export async function requestExtension(sb: RentWalaClient, parent: Booking, newEnd: Date, message?: string) {
  return unwrapRequired<Booking>(
    await sb.rpc('create_booking_request', {
      p_listing: parent.listing_id,
      p_start: parent.end_at,
      p_end: newEnd.toISOString(),
      p_message: message ?? null,
      p_parent_booking: parent.id,
    }),
  );
}

export const respondToBooking = async (sb: RentWalaClient, id: string, approve: boolean, response?: string) =>
  unwrapRequired<Booking>(
    await sb.rpc('respond_to_booking', { p_booking: id, p_approve: approve, p_response: response ?? null }),
  );

export const cancelBooking = async (sb: RentWalaClient, id: string, reason?: string) =>
  unwrapRequired<Booking>(await sb.rpc('cancel_booking', { p_booking: id, p_reason: reason ?? null }));

export const getBookingContact = async (sb: RentWalaClient, id: string) =>
  unwrapRequired<{ full_name: string | null; phone: string | null }>(
    await sb.rpc('get_booking_contact', { p_booking: id }),
  );

export async function getMyBookings(
  sb: RentWalaClient,
  renterId: string,
  statuses?: BookingStatus[],
): Promise<BookingWithListing[]> {
  let q = sb.from('rental_bookings').select(BOOKING_WITH_LISTING).eq('renter_id', renterId);
  if (statuses?.length) q = q.in('status', statuses);
  return unwrap(await q.order('start_at', { ascending: false })) ?? [];
}

export async function getIncomingRequests(
  sb: RentWalaClient,
  ownerId: string,
  statuses: BookingStatus[] = ['pending'],
): Promise<BookingWithListing[]> {
  const res = await sb
    .from('rental_bookings')
    .select(BOOKING_WITH_LISTING)
    .eq('owner_id', ownerId)
    .in('status', statuses)
    .order('created_at', { ascending: false });
  return unwrap(res) ?? [];
}

export async function getBooking(sb: RentWalaClient, id: string): Promise<BookingWithListing | null> {
  return unwrap(await sb.from('rental_bookings').select(BOOKING_WITH_LISTING).eq('id', id).maybeSingle());
}

export async function getBookingHistory(sb: RentWalaClient, id: string): Promise<BookingStatusHistory[]> {
  return unwrap(await sb.from('booking_status_history').select('*').eq('booking_id', id).order('created_at')) ?? [];
}

export async function getBookingMessages(sb: RentWalaClient, id: string): Promise<BookingMessage[]> {
  return unwrap(await sb.from('booking_messages').select('*').eq('booking_id', id).order('created_at')) ?? [];
}

export async function sendBookingMessage(sb: RentWalaClient, bookingId: string, senderId: string, body: string) {
  return unwrapRequired<BookingMessage>(
    await sb.from('booking_messages').insert({ booking_id: bookingId, sender_id: senderId, body }).select().single(),
  );
}

export const submitReview = async (sb: RentWalaClient, bookingId: string, rating: number, comment?: string) =>
  unwrapRequired<Review>(
    await sb.rpc('submit_review', { p_booking: bookingId, p_rating: rating, p_comment: comment ?? null }),
  );

export async function getListingReviews(sb: RentWalaClient, listingId: string, limit = 20): Promise<Review[]> {
  const res = await sb
    .from('reviews')
    .select('*')
    .eq('listing_id', listingId)
    .eq('direction', 'renter_to_owner')
    .eq('is_hidden', false)
    .order('created_at', { ascending: false })
    .limit(limit);
  return unwrap(res) ?? [];
}
