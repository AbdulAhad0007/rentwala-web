import 'server-only';
import { createHash, randomBytes } from 'node:crypto';

export const RESET_MINUTES = 10;

/** 256-bit random token for the link; only its SHA-256 hash is stored. */
export const newToken = () => randomBytes(32).toString('base64url');
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
export const isTokenShape = (t: unknown): t is string => typeof t === 'string' && /^[A-Za-z0-9_-]{43}$/.test(t);

/**
 * Base URL used inside the emailed link. Uses the configured site URL — never the request's
 * Host header, which an attacker could spoof to receive someone else's reset link. Falls back
 * to the request origin only in development (e.g. testing on a phone over the LAN).
 */
export function linkBase(requestOrigin: string) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.NODE_ENV === 'production') {
    return (configured && !/localhost|127\.0\.0\.1/.test(configured) ? configured : 'https://rentwala-web.vercel.app').replace(/\/$/, '');
  }
  return (configured && !/localhost|127\.0\.0\.1/.test(configured) ? configured : requestOrigin).replace(/\/$/, '');
}

/** Where to send the user after a successful reset: the app's login screen (deep link). */
export const appLoginUrl = () => process.env.APP_LOGIN_URL || 'rentwala://login';

// Light per-IP throttle (per server instance) on top of the per-account limit in Postgres.
const hits = new Map<string, number[]>();
export function ipAllowed(ip: string, max = 10, windowMs = 15 * 60_000) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length <= max;
}
