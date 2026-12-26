import { describe, expect, it, vi } from 'vitest';
import { ApiError } from './client';
import { admin, bookings, chat, integrity, msg91, payments, profile, ratings, storage, system } from './index';
import type { RentWalaClient } from './client';

function mockClient(overrides: Record<string, unknown> = {}): RentWalaClient {
  return overrides as unknown as RentWalaClient;
}

describe('storage security', () => {
  const uid = '11111111-1111-4111-8111-111111111111';
  const lid = '22222222-2222-4222-8222-222222222222';

  it('rejects non-UUID userId or path traversal before touching storage', async () => {
    const upload = vi.fn().mockResolvedValue({ data: { path: 'x' }, error: null });
    const sb = mockClient({ storage: { from: () => ({ upload }) } });
    await expect(storage.uploadAvatar(sb, '../evil', new Uint8Array(10), 'image/jpeg', 100)).rejects.toThrow(/Invalid user id/i);
    await expect(storage.uploadListingImage(sb, uid, '../escape', new Uint8Array(10), 'image/jpeg', 100, 0)).rejects.toThrow(/Invalid listing id/i);
    await expect(storage.removeListingImage(sb, lid, '../secret/doc.pdf')).rejects.toThrow(/Invalid image path/i);
    expect(upload).not.toHaveBeenCalled();
  });

  it('rejects unsupported MIME types and oversized listing photo positions', async () => {
    const sb = mockClient({ storage: { from: () => ({ upload: vi.fn() }) } });
    await expect(storage.uploadAvatar(sb, uid, new Uint8Array(10), 'text/html', 100)).rejects.toThrow();
    await expect(storage.uploadVerificationDocument(sb, uid, new Uint8Array(10), 'application/javascript', 100)).rejects.toThrow();
    await expect(storage.uploadListingImage(sb, uid, lid, new Uint8Array(10), 'image/png', 100, 12)).rejects.toThrow(/Too many photos/i);
  });

  it('uploads clean UUID-scoped object path for valid inputs', async () => {
    const upload = vi.fn().mockResolvedValue({ data: { path: 'ok' }, error: null });
    const sb = mockClient({ storage: { from: () => ({ upload }) } });
    const path = await storage.uploadAvatar(sb, uid, new Uint8Array(10), 'image/jpeg', 1024);
    expect(path).toMatch(new RegExp(`^${uid}/[0-9a-f-]{36}\\.jpg$`));
    expect(upload).toHaveBeenCalledTimes(1);
  });
});

describe('system telemetry sanitization & rate cap', () => {
  it('strips control characters, Bearer tokens, JWTs and secret parameters', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: null });
    const sb = mockClient({ rpc });
    await system.logClientEvent(
      sb,
      'app',
      'error',
      'Line1\nLine2 Bearer superSecretToken123 eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig password=hunter2',
    );
    expect(rpc).toHaveBeenCalledTimes(1);
    const args = rpc.mock.calls[0]![1] as { p_message: string };
    expect(args.p_message).not.toContain('\n');
    expect(args.p_message).toContain('Bearer [redacted]');
    expect(args.p_message).toContain('[jwt-redacted]');
    expect(args.p_message).toContain('password=[redacted]');
    expect(args.p_message).not.toContain('superSecretToken123');
    expect(args.p_message).not.toContain('hunter2');
  });
});

describe('payments fail-closed boundary', () => {
  it('returns false when payments_enabled setting is missing or false', async () => {
    const sbOff = mockClient({
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { value: false }, error: null }) }) }) }),
    });
    expect(await payments.arePaymentsEnabled(sbOff)).toBe(false);
  });

  it('surfaces server error code when payments-create-order returns unconfigured', async () => {
    const fakeResponse = new Response(JSON.stringify({ error: 'payment_provider_not_configured', message: 'Disabled' }), { status: 503 });
    const sb = mockClient({
      functions: {
        invoke: vi.fn().mockResolvedValue({ data: null, error: { context: fakeResponse } }),
      },
    });
    await expect(payments.createPaymentOrder(sb, '11111111-1111-4111-8111-111111111111')).rejects.toMatchObject({
      code: 'payment_provider_not_configured',
      retryable: false,
    });
  });
});

describe('msg91 OTP precheck and validation enforcement', () => {
  it('aborts cleanly before calling widget when Edge precheck returns rate_limited', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const sb = mockClient({
      functions: {
        invoke: vi.fn().mockResolvedValue({ data: { ok: false, error: { code: 'rate_limited', message: 'Slow down' } }, error: null }),
      },
    });
    await expect(
      msg91.sendMsg91Otp(sb, { widgetId: 'w', tokenAuth: 't' }, '+919876543210', 'login'),
    ).rejects.toMatchObject({ code: 'rate_limited', retryable: true });
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('blocks OTP send in reset mode when phone number is not registered in DB', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const sb = mockClient({
      functions: {
        invoke: vi.fn().mockResolvedValue({
          data: { ok: false, error: { code: 'phone_not_registered', message: 'No registered RantWala account found with this mobile number.' } },
          error: null,
        }),
      },
    });
    await expect(
      msg91.sendMsg91Otp(sb, { widgetId: 'w', tokenAuth: 't' }, '+919876543210', 'reset'),
    ).rejects.toMatchObject({ code: 'phone_not_registered', retryable: false });
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('completes reset session via magiclink tokenHash and validates updateMyPassword inputs', async () => {
    const verifyOtp = vi.fn().mockResolvedValue({ data: { session: { user: { id: 'u1' } } }, error: null });
    const updateUser = vi.fn().mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
    const sb = mockClient({
      functions: {
        invoke: vi.fn().mockResolvedValue({ data: { ok: true, tokenHash: 'hash-123' }, error: null }),
      },
      auth: { verifyOtp, updateUser },
    });

    await msg91.completeMsg91PasswordReset(sb, '+919876543210', 'msg91-jwt');
    expect(verifyOtp).toHaveBeenCalledWith({ token_hash: 'hash-123', type: 'magiclink' });

    await expect(profile.updateMyPassword(sb, { password: 'Password1', confirm_password: 'Mismatch1' })).rejects.toThrow();
    expect(updateUser).not.toHaveBeenCalled();

    await profile.updateMyPassword(sb, { password: 'Password1', confirm_password: 'Password1' });
    expect(updateUser).toHaveBeenCalledWith({ password: 'Password1' });
  });
});

describe('business & RBAC API boundaries', () => {
  it('rejects empty or oversized chat messages client-side without DB call', async () => {
    const sb = mockClient({ from: vi.fn() });
    await expect(chat.sendMessage(sb, 'c1', 'u1', '   ')).rejects.toBeInstanceOf(ApiError);
    await expect(chat.sendMessage(sb, 'c1', 'u1', 'x'.repeat(2001))).rejects.toBeInstanceOf(ApiError);
  });

  it('rejects out-of-range owner ratings before RPC call', async () => {
    const sb = mockClient({ rpc: vi.fn() });
    await expect(ratings.rateOwner(sb, 'u1', 0)).rejects.toBeInstanceOf(ApiError);
    await expect(ratings.rateOwner(sb, 'u1', 6)).rejects.toBeInstanceOf(ApiError);
    await expect(ratings.rateOwner(sb, 'u1', 3.5)).rejects.toBeInstanceOf(ApiError);
  });

  it('rejects invalid booking date ranges via Zod before RPC call', async () => {
    const sb = mockClient({ rpc: vi.fn() });
    const now = new Date();
    await expect(
      bookings.requestBooking(sb, {
        listing_id: '11111111-1111-4111-8111-111111111111',
        start_at: now,
        end_at: now,
      }),
    ).rejects.toThrow();
  });

  it('invokes audited admin_reveal_bank_details RPC with user id and reason', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: { account_number: '9988' }, error: null });
    const sb = mockClient({ rpc });
    const res = await admin.revealBankDetails(sb, 'u-1', 'Payout check');
    expect(rpc).toHaveBeenCalledWith('admin_reveal_bank_details', { p_user: 'u-1', p_reason: 'Payout check' });
    expect(res.account_number).toBe('9988');
  });

  it('fails open with explicit fallback verdict when Play Integrity edge is unreachable', async () => {
    const sb = mockClient({
      functions: { invoke: vi.fn().mockResolvedValue({ data: null, error: new Error('offline') }) },
    });
    const res = await integrity.verifyAppIntegrity(sb, {
      action: 'booking_create',
      requestHash: integrity.createIntegrityNonce(),
    });
    expect(res).toEqual({ verified: false, verdict: 'fallback_unreachable', allow: true });
    expect(integrity.createIntegrityNonce()).toMatch(/^[0-9a-f]{36}$/);
  });
});
