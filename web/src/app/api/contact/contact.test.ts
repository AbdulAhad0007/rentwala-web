import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: vi.fn(),
}));

import { POST } from './route';

function makeReq(body: unknown, origin = 'https://rantwala.in', ip = '203.0.113.50') {
  return new NextRequest('https://rantwala.in/api/contact', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin,
      'x-vercel-forwarded-for': ip,
    },
    body: JSON.stringify(body),
  });
}

describe('POST /api/contact security & validation', () => {
  it('rejects untrusted cross-origin submissions with 403', async () => {
    const res = await POST(
      makeReq(
        { name: 'Test User', email: 'test@example.com', subject: 'Hello', message: 'Valid longer inquiry message.' },
        'https://evil.example',
      ),
    );
    expect(res.status).toBe(403);
  });

  it('rejects invalid input fields with 400', async () => {
    const res = await POST(makeReq({ name: 'A', email: 'bad', subject: 'x', message: 'short' }, 'https://rantwala.in', '203.0.113.51'));
    expect(res.status).toBe(400);
  });

  it('silently neutralizes honeypot bot submissions without touching DB', async () => {
    const res = await POST(
      makeReq(
        {
          name: 'Bot Name',
          email: 'bot@example.com',
          subject: 'Spam offer',
          message: 'This looks like a spam submission with honeypot filled.',
          website: 'http://spam.example',
        },
        'https://rantwala.in',
        '203.0.113.52',
      ),
    );
    expect(res.status).toBe(200);
  });

  it('enforces per-IP rate limiting after 5 requests', async () => {
    const ip = '203.0.113.99';
    for (let i = 0; i < 5; i++) {
      await POST(makeReq({ name: 'A', email: 'bad', subject: 's', message: 'short' }, 'https://rantwala.in', ip));
    }
    const limited = await POST(
      makeReq(
        { name: 'Valid Name', email: 'user@example.com', subject: 'Help', message: 'Testing rate limit rejection cleanly.' },
        'https://rantwala.in',
        ip,
      ),
    );
    expect(limited.status).toBe(429);
  });
});
