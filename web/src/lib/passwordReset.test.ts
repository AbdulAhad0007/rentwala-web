import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('server-only', () => ({}));

import { hashToken, isTokenShape, isTrustedOrigin, linkBase, newToken, getClientIp, ipAllowed } from './passwordReset';

describe('passwordReset security primitives', () => {
  it('generates 256-bit unique base64url tokens with valid shape', () => {
    const a = newToken();
    const b = newToken();
    expect(a).not.toBe(b);
    expect(isTokenShape(a)).toBe(true);
    expect(isTokenShape('../bad')).toBe(false);
    expect(isTokenShape('short')).toBe(false);
  });

  it('hashes tokens deterministically as 64-char SHA-256 hex without leaking raw token', () => {
    const t = newToken();
    const h = hashToken(t);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(h).not.toContain(t);
    expect(hashToken(t)).toBe(h);
  });

  it('ignores spoofed request origins in production linkBase', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rentwala-web.vercel.app');
    expect(linkBase('https://evil-attacker.example')).toBe('https://rentwala-web.vercel.app');
    vi.unstubAllEnvs();
  });

  it('blocks mismatched Origin headers on state-changing requests', () => {
    const reqSame = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/request', {
      method: 'POST',
      headers: { origin: 'https://rentwala-web.vercel.app' },
    });
    const reqEvil = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/request', {
      method: 'POST',
      headers: { origin: 'https://phish.invalid' },
    });
    expect(isTrustedOrigin(reqSame)).toBe(true);
    expect(isTrustedOrigin(reqEvil)).toBe(false);
  });

  it('prioritizes trusted forwarding headers for client IP', () => {
    const req = new NextRequest('https://rentwala-web.vercel.app/api/password-reset/request', {
      headers: {
        'x-forwarded-for': '9.9.9.9, 10.0.0.1',
        'x-vercel-forwarded-for': '203.0.113.42',
      },
    });
    expect(getClientIp(req)).toBe('203.0.113.42');
  });

  it('enforces per-IP throttling thresholds', () => {
    const key = `test-ip-${Date.now()}`;
    expect(ipAllowed(key, 2, 60_000)).toBe(true);
    expect(ipAllowed(key, 2, 60_000)).toBe(true);
    expect(ipAllowed(key, 2, 60_000)).toBe(false);
  });
});
