import { describe, expect, it } from 'vitest';
import {
  signUpSchema,
  bookingRequestSchema,
  bankDetailsSchema,
  indianPhone,
  listingAvailabilitySchema,
  listingPricingSchema,
  moderationDecisionSchema,
  profileDetailsSchema,
  searchParamsSchema,
} from './index';

describe('indianPhone', () => {
  it('normalises 10-digit numbers to E.164', () => {
    expect(indianPhone.parse('98765 43210')).toBe('+919876543210');
    expect(indianPhone.parse('+91 98765-43210')).toBe('+919876543210');
  });
  it('rejects invalid numbers', () => {
    expect(indianPhone.safeParse('12345').success).toBe(false);
    expect(indianPhone.safeParse('5876543210').success).toBe(false);
    expect(indianPhone.safeParse('98765432101').success).toBe(false);
    expect(indianPhone.safeParse('987654321').success).toBe(false);
  });
  it('accepts stored E.164 and 0-prefixed numbers', () => {
    expect(indianPhone.parse('+919876543210')).toBe('+919876543210');
    expect(indianPhone.parse('09876543210')).toBe('+919876543210');
  });
});

describe('address rules', () => {
  const base = { full_name: 'Asha Verma', contact_phone: '9876543210', account_type: 'renter' as const,
    address_line1: '12 MG Road', city: 'Pune', state: 'Maharashtra', postal_code: '411001' };
  it('accepts a matching state + PIN', () => expect(profileDetailsSchema.safeParse(base).success).toBe(true));
  it('rejects a PIN from another state', () => expect(profileDetailsSchema.safeParse({ ...base, postal_code: '110001' }).success).toBe(false));
  it('rejects 5/7-digit or 0-leading PINs', () => {
    for (const pin of ['41100', '4110011', '011001', '41a001']) expect(profileDetailsSchema.safeParse({ ...base, postal_code: pin }).success).toBe(false);
  });
  it('rejects unknown states, numeric cities and number-only addresses', () => {
    expect(profileDetailsSchema.safeParse({ ...base, state: 'Bombay' }).success).toBe(false);
    expect(profileDetailsSchema.safeParse({ ...base, city: 'Pune123' }).success).toBe(false);
    expect(profileDetailsSchema.safeParse({ ...base, address_line1: '12345' }).success).toBe(false);
  });
});

describe('bankDetailsSchema', () => {
  const bank = {
    account_holder_name: 'Asha Verma', bank_name: 'State Bank of India', account_number: '123456789012',
    confirm_account_number: '123456789012', ifsc: 'sbin0001234', branch_name: 'MG Road, Pune',
  };
  it('accepts valid details and upper-cases IFSC', () => {
    expect(bankDetailsSchema.parse(bank).ifsc).toBe('SBIN0001234');
  });
  it('rejects bad IFSC, unknown bank, short or mismatched account numbers', () => {
    expect(bankDetailsSchema.safeParse({ ...bank, ifsc: 'SBIN1001234' }).success).toBe(false);
    expect(bankDetailsSchema.safeParse({ ...bank, bank_name: 'Fake Bank' }).success).toBe(false);
    expect(bankDetailsSchema.safeParse({ ...bank, account_number: '1234', confirm_account_number: '1234' }).success).toBe(false);
    expect(bankDetailsSchema.safeParse({ ...bank, confirm_account_number: '123456789013' }).success).toBe(false);
    expect(bankDetailsSchema.safeParse({ ...bank, ifsc: 'HDFC0001234' }).success).toBe(false);
    expect(bankDetailsSchema.safeParse({ ...bank, account_number: '000000000000', confirm_account_number: '000000000000' }).success).toBe(false);
  });
});

describe('profileDetailsSchema', () => {
  it('accepts a complete profile', () => {
    const r = profileDetailsSchema.safeParse({
      full_name: 'Asha Verma',
      contact_phone: '98765 43210',
      account_type: 'both',
      address_line1: '12 MG Road',
      city: 'Pune',
      state: 'Maharashtra',
      postal_code: '411001',
    });
    expect(r.success).toBe(true);
  });
  it('rejects bad PIN codes', () => {
    const r = profileDetailsSchema.safeParse({
      full_name: 'Asha Verma',
      account_type: 'owner',
      address_line1: '12 MG Road',
      city: 'Pune',
      state: 'Maharashtra',
      postal_code: '011001',
    });
    expect(r.success).toBe(false);
  });
});

describe('listing schemas', () => {
  it('converts rupees to paise and needs at least one price', () => {
    expect(listingPricingSchema.parse({ price_hour: '₹50' })).toEqual({ price_hour: 5000 });
    expect(listingPricingSchema.safeParse({}).success).toBe(false);
  });
  it('validates availability ordering', () => {
    const future = new Date(Date.now() + 86_400_000);
    const r = listingAvailabilitySchema.safeParse({
      available_from: future,
      available_until: new Date(future.getTime() - 1000),
      min_duration_minutes: 60,
    });
    expect(r.success).toBe(false);
  });
});

describe('booking + search', () => {
  it('rejects inverted booking periods', () => {
    const r = bookingRequestSchema.safeParse({
      listing_id: '00000000-0000-4000-b000-000000000001',
      start_at: '2026-12-01T10:00:00Z',
      end_at: '2026-12-01T09:00:00Z',
    });
    expect(r.success).toBe(false);
  });
  it('applies search defaults', () => {
    const r = searchParamsSchema.parse({ lat: 19.07, lng: 72.87 });
    expect(r.radius_m).toBe(5000);
    expect(r.limit).toBe(200);
  });
  it('requires a reason to reject', () => {
    expect(moderationDecisionSchema.safeParse({ id: '00000000-0000-4000-b000-000000000001', approve: false }).success).toBe(false);
  });
});

describe('signUpSchema', () => {
  const base = {
    email: 'Asha@Example.com', password: 'secret123', confirm_password: 'secret123',
    full_name: 'Asha Verma', contact_phone: '9876543210', account_type: 'owner' as const,
    address_line1: '12 MG Road', city: 'Pune', state: 'Maharashtra', postal_code: '411001',
  };
  it('accepts valid sign-up and normalises email + phone', () => {
    const r = signUpSchema.parse(base);
    expect(r.email).toBe('asha@example.com');
    expect(r.contact_phone).toBe('+919876543210');
  });
  it('rejects mismatched or weak passwords', () => {
    expect(signUpSchema.safeParse({ ...base, confirm_password: 'other123' }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...base, password: 'short', confirm_password: 'short' }).success).toBe(false);
  });
});
