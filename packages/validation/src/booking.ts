import { z } from 'zod';
import { MAX_SEARCH_RADIUS_KM } from '@rentwala/constants';
import { dateTime, latitude, longitude, optionalText, uuid } from './common';

export const bookingRequestSchema = z
  .object({
    listing_id: uuid,
    start_at: dateTime,
    end_at: dateTime,
    message: optionalText(1000),
  })
  .refine((b) => b.end_at > b.start_at, { message: 'End must be after start', path: ['end_at'] })
  .refine((b) => b.end_at.getTime() - b.start_at.getTime() >= 15 * 60_000, {
    message: 'Minimum 15 minutes',
    path: ['end_at'],
  });
export type BookingRequestInput = z.input<typeof bookingRequestSchema>;

export const bookingResponseSchema = z
  .object({
    booking_id: uuid,
    approve: z.boolean(),
    response: optionalText(1000),
  })
  .refine((r) => r.approve || (r.response?.length ?? 0) >= 3, {
    message: 'Tell the renter why (at least 3 characters)',
    path: ['response'],
  });

export const cancelBookingSchema = z.object({ booking_id: uuid, reason: optionalText(1000) });

export const reviewSchema = z.object({
  booking_id: uuid,
  rating: z.number().int().min(1).max(5),
  comment: optionalText(2000),
});

export const bookingMessageSchema = z.object({
  booking_id: uuid,
  body: z.string().trim().min(1, 'Message is empty').max(2000),
});

/** Explore-screen search. Either a period or a duration (from now) may be given. */
export const searchParamsSchema = z
  .object({
    lat: latitude,
    lng: longitude,
    radius_m: z.number().int().min(100).max(MAX_SEARCH_RADIUS_KM * 1000).default(5000),
    start_at: dateTime.optional(),
    end_at: dateTime.optional(),
    duration_minutes: z.number().int().min(15).max(525600).optional(),
    category_ids: z.array(uuid).max(20).optional(),
    min_price_paise: z.number().int().min(0).optional(),
    max_price_paise: z.number().int().min(0).optional(),
    query: z.string().trim().max(100).optional(),
    limit: z.number().int().min(1).max(500).default(200),
    offset: z.number().int().min(0).default(0),
  })
  .refine((s) => !(s.start_at && s.end_at) || s.end_at > s.start_at, {
    message: 'End must be after start',
    path: ['end_at'],
  })
  .refine((s) => s.min_price_paise == null || s.max_price_paise == null || s.max_price_paise >= s.min_price_paise, {
    message: 'Max price must be at least min price',
    path: ['max_price_paise'],
  });
export type SearchParamsInput = z.input<typeof searchParamsSchema>;
export type SearchParams = z.output<typeof searchParamsSchema>;
