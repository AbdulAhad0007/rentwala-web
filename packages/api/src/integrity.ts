import type { RentWalaClient } from './client';

export interface IntegrityCheckResult {
  verified: boolean;
  verdict: string;
  allow: boolean;
}

/** Generates a URL-safe random request nonce bound to the integrity check. */
export function createIntegrityNonce(): string {
  const bytes = new Uint8Array(18);
  const c = (globalThis as { crypto?: Partial<Crypto> }).crypto;
  if (typeof c?.getRandomValues === 'function') c.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Verifies an Android Play Integrity token server-side via `play-integrity-verify`.
 * Never trusts client-only booleans; returns server verdict + graceful fallback status.
 */
export async function verifyAppIntegrity(
  sb: RentWalaClient,
  params: { action: string; requestHash: string; integrityToken?: string; platform?: string },
): Promise<IntegrityCheckResult> {
  const { data, error } = await sb.functions.invoke<IntegrityCheckResult>('play-integrity-verify', {
    body: params,
  });
  if (error || !data) {
    return { verified: false, verdict: 'fallback_unreachable', allow: true };
  }
  return data;
}
