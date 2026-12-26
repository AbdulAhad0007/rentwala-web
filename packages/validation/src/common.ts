import { z } from 'zod';

export const uuid = z.uuid('Invalid id');

/** Strips spaces/dashes and an optional +91 / 91 / 0 prefix, leaving the bare mobile digits. */
export const toTenDigitPhone = (v: string | null | undefined) => {
  const d = (v ?? '').replace(/[\s-]/g, '').replace(/^\+91/, '');
  return d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d;
};

/** Indian mobile: exactly 10 digits starting 6-9. Output is E.164 (+91XXXXXXXXXX). */
export const indianPhone = z
  .string()
  .trim()
  .transform(toTenDigitPhone)
  .pipe(
    z
      .string()
      .min(1, 'Enter your mobile number')
      .regex(/^\d+$/, 'Use digits only')
      .length(10, 'Mobile number must be exactly 10 digits')
      .regex(/^[6-9]/, 'Mobile number must start with 6, 7, 8 or 9'),
  )
  .transform((v) => `+91${v}`);

export const otpCode = z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code');

export const email = z.email('Enter a valid email address').trim().toLowerCase();

export const pinCode = z
  .string()
  .trim()
  .min(1, 'Enter the PIN code')
  .regex(/^\d+$/, 'PIN code must contain digits only')
  .length(6, 'PIN code must be exactly 6 digits')
  .regex(/^[1-9]/, 'PIN code cannot start with 0');

/** City / locality names: letters, spaces and . ' - ( ) only. */
export const placeName = (what: string) =>
  z
    .string()
    .trim()
    .min(2, `Enter the ${what}`)
    .max(100, `${what[0]!.toUpperCase()}${what.slice(1)} is too long`)
    .regex(/^[\p{L}][\p{L}\p{M} .'()-]*$/u, `${what[0]!.toUpperCase()}${what.slice(1)} can contain letters only`);

/** Street address: needs at least one letter (not just a number) and no control/emoji junk. */
export const streetAddress = (min = 5) =>
  z
    .string()
    .trim()
    .min(min, `Address must be at least ${min} characters`)
    .max(200, 'Address is too long')
    .regex(/\p{L}/u, 'Address must include a street / area name')
    .regex(/^[\p{L}\p{M}\p{N} ,.'#/&()\-:]+$/u, 'Address contains invalid characters');

export const personName = z
  .string()
  .trim()
  .min(2, 'Name is too short')
  .max(120, 'Name is too long')
  .regex(/^[\p{L}][\p{L}\p{M} .'-]*$/u, 'Use letters only');

export const latitude = z.number().min(-90).max(90);
export const longitude = z.number().min(-180).max(180);
export const coordinates = z.object({ lat: latitude, lng: longitude });

/** Accepts ISO strings or Date, outputs Date. */
export const dateTime = z.coerce.date({ error: 'Enter a valid date and time' });

/** Rupees entered by the user -> integer paise. */
export const rupeeAmount = z
  .union([z.number(), z.string()])
  .transform((v) => (typeof v === 'number' ? v : Number(String(v).replace(/[₹,\s]/g, ''))))
  .pipe(z.number().finite('Enter a valid amount').min(1, 'Minimum ₹1').max(10_000_000, 'Amount too large'))
  .transform((r) => Math.round(r * 100));

export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maximum ${max} characters`)
    .optional()
    .transform((v) => (v ? v : undefined));
