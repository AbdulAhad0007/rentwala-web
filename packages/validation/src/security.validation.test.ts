import { describe, expect, it } from 'vitest';
import {
  bookingRequestSchema,
  documentFileSchema,
  imageFileSchema,
  personName,
  resetPasswordSchema,
  roleActionSchema,
  searchParamsSchema,
  streetAddress,
} from './index';

describe('security input validation boundaries', () => {
  it('blocks XSS / HTML angle brackets and control chars in names & addresses', () => {
    expect(personName.safeParse('<script>alert(1)</script>').success).toBe(false);
    expect(streetAddress().safeParse('12 Main St <img onerror=alert(1)>').success).toBe(false);
  });

  it('rejects script/SVG uploads and oversized files', () => {
    expect(imageFileSchema.safeParse({ mimeType: 'image/svg+xml', size: 1000 }).success).toBe(false);
    expect(imageFileSchema.safeParse({ mimeType: 'image/jpeg', size: 10 * 1024 * 1024 }).success).toBe(false);
    expect(documentFileSchema.safeParse({ mimeType: 'application/x-msdownload', size: 1024 }).success).toBe(false);
  });

  it('rejects pathologically large search queries, out-of-bounds coordinates, or inverted min/max prices', () => {
    expect(searchParamsSchema.safeParse({ lat: 95, lng: 72 }).success).toBe(false);
    expect(searchParamsSchema.safeParse({ lat: 19, lng: 72, min_price_paise: 500, max_price_paise: 100 }).success).toBe(false);
    expect(searchParamsSchema.safeParse({ lat: 19, lng: 72, query: 'a'.repeat(150) }).success).toBe(false);
    expect(searchParamsSchema.safeParse({ lat: 19, lng: 72, limit: 1000 }).success).toBe(false);
  });

  it('enforces minimum 15-minute booking duration and valid UUID', () => {
    const start = new Date('2027-01-01T10:00:00Z');
    const tooShort = new Date('2027-01-01T10:10:00Z');
    expect(bookingRequestSchema.safeParse({ listing_id: 'not-a-uuid', start_at: start, end_at: tooShort }).success).toBe(false);
    expect(
      bookingRequestSchema.safeParse({
        listing_id: '11111111-1111-4111-8111-111111111111',
        start_at: start,
        end_at: tooShort,
      }).success,
    ).toBe(false);
  });

  it('prevents granting/revoking implicit base role "user" via roleActionSchema', () => {
    expect(
      roleActionSchema.safeParse({
        user_id: '11111111-1111-4111-8111-111111111111',
        role: 'user',
        grant: true,
      }).success,
    ).toBe(false);
  });

  it('enforces strong matching passwords in resetPasswordSchema', () => {
    expect(resetPasswordSchema.safeParse({ password: 'Password1', confirm_password: 'Password1' }).success).toBe(true);
    expect(resetPasswordSchema.safeParse({ password: 'Password1', confirm_password: 'Password2' }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: 'onlyletters', confirm_password: 'onlyletters' }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: 'short1', confirm_password: 'short1' }).success).toBe(false);
  });
});
