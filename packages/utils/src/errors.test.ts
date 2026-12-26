import { describe, expect, it } from 'vitest';
import { isConnectivityAppError, toAppError } from './errors';

describe('toAppError mapping', () => {
  it('maps Postgres HINT business/security errors deterministically', () => {
    expect(toAppError({ hint: 'already_booked', code: 'P0001' })).toMatchObject({ code: 'already_booked', retryable: false });
    expect(toAppError({ hint: 'owner_unverified', code: 'P0001' })).toMatchObject({ code: 'owner_unverified', retryable: false });
    expect(toAppError({ hint: 'rate_limited', code: 'P0001' })).toMatchObject({ code: 'rate_limited', retryable: false });
  });

  it('maps RLS/permission denied and unauthenticated SQLSTATEs', () => {
    expect(toAppError({ code: '42501', message: 'permission denied' })).toMatchObject({ code: 'forbidden', retryable: false });
    expect(toAppError({ status: 403 })).toMatchObject({ code: 'forbidden', retryable: false });
    expect(toAppError({ code: '28000' })).toMatchObject({ code: 'unauthenticated', retryable: false });
    expect(toAppError({ status: 401 })).toMatchObject({ code: 'unauthenticated', retryable: false });
  });

  it('does NOT misclassify code TypeErrors as network errors', () => {
    const bug = new TypeError("Cannot read properties of undefined (reading 'id')");
    expect(toAppError(bug)).toMatchObject({ code: 'unknown', retryable: true });
    expect(toAppError(bug).message).not.toMatch(/Network error/i);
  });

  it('distinguishes offline, timeout, network drop, server 503, and auth errors', () => {
    expect(toAppError(new TypeError('Failed to fetch'))).toMatchObject({ code: 'network', retryable: true });
    expect(toAppError(Object.assign(new Error('Aborted'), { name: 'TimeoutError' }))).toMatchObject({ code: 'timeout', retryable: true });
    expect(toAppError(new Error('No internet connection'))).toMatchObject({ code: 'offline', retryable: true });
    expect(toAppError({ status: 503, message: 'Service Unavailable' })).toMatchObject({ code: 'service_unavailable', retryable: true });
    expect(isConnectivityAppError(toAppError(new Error('No internet')))).toBe(true);
    expect(isConnectivityAppError(toAppError({ status: 401 }))).toBe(false);
    expect(toAppError({ __isAuthError: true, code: 'over_sms_send_rate_limit', message: 'Too fast', status: 429 })).toMatchObject({
      code: 'over_sms_send_rate_limit',
      retryable: true,
    });
  });
});
