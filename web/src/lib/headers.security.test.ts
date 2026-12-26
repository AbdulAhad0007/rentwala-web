import { describe, expect, it } from 'vitest';
import webConfig from '../../next.config';
import adminConfig from '../../../admin/next.config';

describe('Next.js HTTP security headers (web & admin)', () => {
  it('enforces CSP, HSTS, X-Frame-Options DENY, nosniff and disables X-Powered-By on web', async () => {
    expect(webConfig.poweredByHeader).toBe(false);
    const rules = await webConfig.headers?.();
    const hdrs = Object.fromEntries((rules?.[0]?.headers ?? []).map((h) => [h.key, h.value]));
    expect(hdrs['X-Frame-Options']).toBe('DENY');
    expect(hdrs['X-Content-Type-Options']).toBe('nosniff');
    expect(hdrs['Strict-Transport-Security']).toContain('max-age=31536000');
    expect(hdrs['Content-Security-Policy']).toContain("frame-ancestors 'none'");
    expect(hdrs['Content-Security-Policy']).toContain("object-src 'none'");
  });

  it('enforces CSP (allowing tile hosts), HSTS, X-Frame-Options DENY, and disables X-Powered-By on admin', async () => {
    expect(adminConfig.poweredByHeader).toBe(false);
    const rules = await adminConfig.headers?.();
    const hdrs = Object.fromEntries((rules?.[0]?.headers ?? []).map((h) => [h.key, h.value]));
    expect(hdrs['X-Frame-Options']).toBe('DENY');
    expect(hdrs['X-Content-Type-Options']).toBe('nosniff');
    expect(hdrs['Strict-Transport-Security']).toContain('max-age=31536000');
    expect(hdrs['Content-Security-Policy']).toContain('https://*.tile.openstreetmap.org');
  });
});
