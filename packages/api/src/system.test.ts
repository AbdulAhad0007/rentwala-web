import { describe, expect, it } from 'vitest';
import { sanitizeLogContext, sanitizeLogMessage } from './system';

describe('system crash & log PII sanitization', () => {
  it('redacts JWTs, Bearer tokens, OTP/secrets, phone numbers, and emails from messages', () => {
    const raw =
      'Auth failed Bearer abc.def.ghi otp=445566 eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.sig phone +91 9876543210 email test.user@example.com';
    const clean = sanitizeLogMessage(raw);
    expect(clean).not.toContain('abc.def.ghi');
    expect(clean).not.toContain('445566');
    expect(clean).not.toContain('eyJhbGci');
    expect(clean).not.toContain('9876543210');
    expect(clean).not.toContain('test.user@example.com');
    expect(clean).toContain('[jwt-redacted]');
    expect(clean).toContain('[phone-redacted]');
    expect(clean).toContain('[email-redacted]');
  });

  it('strips sensitive keys recursively while preserving safe diagnostic fields', () => {
    const ctx = sanitizeLogContext({
      where: 'explore_search',
      appVersion: '1.0.1',
      osVersion: '14',
      deviceModel: 'Pixel 7',
      access_token: 'secret-value',
      mobile: '9876543210',
      nested: { otp: '123456', route: '/explore' },
    });
    expect(ctx.where).toBe('explore_search');
    expect(ctx.appVersion).toBe('1.0.1');
    expect(ctx.deviceModel).toBe('Pixel 7');
    expect(ctx.access_token).toBe('[redacted]');
    expect(ctx.mobile).toBe('[redacted]');
    expect((ctx.nested as Record<string, unknown>).otp).toBe('[redacted]');
    expect((ctx.nested as Record<string, unknown>).route).toBe('/explore');
  });
});
