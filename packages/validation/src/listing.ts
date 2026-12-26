import { z } from 'zod';
import { AREA_UNITS, UPLOAD_LIMITS } from '@rentwala/constants';
import { INDIAN_STATES, pinMatchesState } from '@rentwala/constants';
import { coordinates, dateTime, optionalText, pinCode, placeName, rupeeAmount, streetAddress, uuid } from './common';
import { pickedImageSchema } from './profile';

// Step 1
export const listingBasicsSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(120),
  description: z.string().trim().min(20, 'Describe the space in at least 20 characters').max(5000),
  category_id: uuid,
});

// Step 2
export const listingLocationSchema = z
  .object({
    location: coordinates,
    address_line1: streetAddress(3),
    address_line2: optionalText(200),
    landmark: optionalText(200),
    locality: z.string().trim().min(2, 'Enter the locality / area').max(120),
    city: placeName('city'),
    state: z.enum(INDIAN_STATES, { error: 'Select the state' }),
    postal_code: pinCode,
    show_exact_location: z.boolean().default(false),
  })
  .refine((l) => l.location.lat >= 6 && l.location.lat <= 37.5 && l.location.lng >= 68 && l.location.lng <= 97.5, {
    message: 'Pin the location on the map (must be in India)',
    path: ['location'],
  })
  .refine((l) => pinMatchesState(l.postal_code, l.state), {
    message: 'This PIN code does not belong to the selected state',
    path: ['postal_code'],
  });

// Step 3
export const listingPhotosSchema = z.object({
  photos: z
    .array(pickedImageSchema.extend({ uri: z.string().min(1) }))
    .min(1, 'Add at least one photo')
    .max(UPLOAD_LIMITS.listingMaxImages, `Up to ${UPLOAD_LIMITS.listingMaxImages} photos`),
});

// Step 4 — rupees in, paise out.
export const listingPricingSchema = z
  .object({
    price_hour: rupeeAmount.optional(),
    price_day: rupeeAmount.optional(),
    price_week: rupeeAmount.optional(),
    price_month: rupeeAmount.optional(),
  })
  .refine((p) => p.price_hour != null || p.price_day != null || p.price_week != null || p.price_month != null, {
    message: 'Set at least one price',
    path: ['price_hour'],
  });

// Step 5
export const weeklyWindowSchema = z
  .object({
    weekday: z.number().int().min(0).max(6),
    start_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'HH:MM'),
    end_time: z.string().regex(/^(([01]\d|2[0-3]):[0-5]\d|24:00)$/, 'HH:MM'),
  })
  .refine((w) => w.end_time > w.start_time, { message: 'End must be after start', path: ['end_time'] });

export const listingAvailabilitySchema = z
  .object({
    available_from: dateTime.optional(),
    available_until: dateTime.optional(),
    min_duration_minutes: z.number().int().min(15, 'Minimum 15 minutes').max(525600),
    max_duration_minutes: z.number().int().min(15).max(525600).optional(),
    timezone: z.string().min(3).default('Asia/Kolkata'),
    weekly_hours: z.array(weeklyWindowSchema).max(70).default([]),
  })
  .refine((a) => !a.available_from || !a.available_until || a.available_until > a.available_from, {
    message: 'Available-until must be after available-from',
    path: ['available_until'],
  })
  .refine((a) => !a.available_until || a.available_until.getTime() > Date.now(), {
    message: 'Available-until must be in the future',
    path: ['available_until'],
  })
  .refine((a) => a.max_duration_minutes == null || a.max_duration_minutes >= a.min_duration_minutes, {
    message: 'Maximum must be at least the minimum',
    path: ['max_duration_minutes'],
  });

// Step 6
export const listingDetailsSchema = z
  .object({
    amenities: z.array(z.string().trim().min(1).max(60)).max(40).default([]),
    rules: optionalText(3000),
    restrictions: optionalText(3000),
    access_instructions: optionalText(2000),
    /** Optional area size; empty string = not given. */
    area_size: z
      .union([z.number(), z.string().trim()])
      .optional()
      .transform((v) => (v === '' || v == null ? undefined : Number(v)))
      .pipe(
        z
          .number({ error: 'Enter the area as a number' })
          .positive('Area must be more than 0')
          .max(100_000_000, 'Area is too large')
          .transform((n) => Math.round(n * 100) / 100)
          .optional(),
      ),
    area_unit: z.enum(AREA_UNITS).optional(),
  })
  .refine((d) => d.area_size == null || d.area_unit != null, { message: 'Select the area unit', path: ['area_unit'] });

export const listingDraftSchema = listingBasicsSchema
  .and(listingLocationSchema)
  .and(listingPricingSchema)
  .and(listingAvailabilitySchema)
  .and(listingDetailsSchema);
export type ListingDraftInput = z.input<typeof listingDraftSchema>;
export type ListingDraft = z.output<typeof listingDraftSchema>;

export const reportSchema = z.object({
  reason: z.enum(['fraud', 'misleading', 'unsafe', 'inappropriate', 'spam', 'harassment', 'not_available', 'other']),
  details: optionalText(2000),
});
