import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const { rpcMock, updateUserMock, sendEmailMock } = vi.hoisted(() => ({
  rpcMock: vi.fn(),
  updateUserMock: vi.fn(),
  sendEmailMock: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({
    rpc: rpcMock,
    auth: { admin: { updateUserById: updateUserMock } },
  }),
}));
vi.mock('@/lib/emailjs', () => ({
  emailJsConfigured: () => true,
  sendEmail: sendEmailMock,
}));

import { POST as requestPost } from './request/route';
import { POST as confirmPost } from './confirm/route';
import { newToken } from '@/lib/passwordReset';

describe('password-reset HTTP routes security', () => {
  it('rejects foreign Origin header on /request with 403', async () => {
    const req = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/request', {
      method: 'POST',
      headers: { origin: 'https://evil.invalid', 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'user@example.com' }),
    });
    const res = await requestPost(req);
    expect(res.status).toBe(403);
  });

  it('rejects invalid email and oversized payloads safely', async () => {
    const reqBad = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/request', {
      method: 'POST',
      headers: { origin: 'https://rentwala-web.vercel.app', 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' }),
    });
    expect((await requestPost(reqBad)).status).toBe(400);

    const reqBig = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/request', {
      method: 'POST',
      headers: { origin: 'https://rentwala-web.vercel.app', 'content-type': 'application/json' },
      body: 'x'.repeat(3000),
    });
    expect((await requestPost(reqBig)).status).toBe(413);
  });

  it('returns identical generic 200 message when account does not exist (no user enumeration)', async () => {
    rpcMock.mockResolvedValueOnce({ data: null, error: null });
    const req = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/request', {
      method: 'POST',
      headers: { origin: 'https://rentwala-web.vercel.app', 'content-type': 'application/json', 'x-real-ip': '198.51.100.9' },
      body: JSON.stringify({ email: 'nobody@example.com' }),
    });
    const res = await requestPost(req);
    const json = (await res.json()) as { ok: boolean; message: string };
    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it('returns 429 when DB rate limiter triggers', async () => {
    rpcMock.mockResolvedValueOnce({ data: { rate_limited: true }, error: null });
    const req = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/request', {
      method: 'POST',
      headers: { origin: 'https://rentwala-web.vercel.app', 'content-type': 'application/json', 'x-real-ip': '198.51.100.10' },
      body: JSON.stringify({ email: 'user@example.com' }),
    });
    expect((await requestPost(req)).status).toBe(429);
  });

  it('consumes token atomically on /confirm, updates password, and revokes sessions', async () => {
    const token = newToken();
    rpcMock
      .mockResolvedValueOnce({ data: 'user-uuid-1', error: null }) // pw_reset_consume
      .mockResolvedValueOnce({ data: null, error: null }); // pw_reset_finish
    updateUserMock.mockResolvedValueOnce({ error: null });

    const req = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/confirm', {
      method: 'POST',
      headers: { origin: 'https://rentwala-web.vercel.app', 'content-type': 'application/json', 'x-real-ip': '198.51.100.11' },
      body: JSON.stringify({ token, password: 'Password123', confirm: 'Password123' }),
    });
    const res = await confirmPost(req);
    const json = (await res.json()) as { ok: boolean; redirectTo: string };
    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.redirectTo).toBe('rentwala://login');
    expect(updateUserMock).toHaveBeenCalledWith('user-uuid-1', { password: 'Password123' });
    expect(rpcMock).toHaveBeenCalledWith('pw_reset_finish', { p_user: 'user-uuid-1' });
  });

  it('rejects malformed or expired reset tokens', async () => {
    const reqBad = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/confirm', {
      method: 'POST',
      headers: { origin: 'https://rentwala-web.vercel.app', 'content-type': 'application/json', 'x-real-ip': '198.51.100.12' },
      body: JSON.stringify({ token: 'bad', password: 'Password123', confirm: 'Password123' }),
    });
    expect((await confirmPost(reqBad)).status).toBe(400);

    rpcMock.mockResolvedValueOnce({ data: null, error: { hint: 'expired' } });
    const reqExp = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/confirm', {
      method: 'POST',
      headers: { origin: 'https://rentwala-web.vercel.app', 'content-type': 'application/json', 'x-real-ip': '198.51.100.13' },
      body: JSON.stringify({ token: newToken(), password: 'Password123', confirm: 'Password123' }),
    });
    expect((await confirmPost(reqExp)).status).toBe(410);
  });
});
