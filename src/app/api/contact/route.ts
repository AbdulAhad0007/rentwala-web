import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getClientIp, hashToken, ipAllowed, isTrustedOrigin } from '@/lib/passwordReset';
import { persistContactInquiry } from '@/lib/services/contact';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(120, 'Name is too long'),
  email: z.string().trim().email('Enter a valid email address').max(254),
  subject: z.string().trim().min(2, 'Enter a subject').max(160, 'Subject is too long'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000, 'Message is too long'),
  website: z.string().max(200).optional(),
});

export async function POST(req: NextRequest) {
  if (!isTrustedOrigin(req)) {
    return NextResponse.json({ ok: false, message: 'Forbidden origin.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  if (!ipAllowed(`contact:${ip}`, 5, 15 * 60_000)) {
    return NextResponse.json({ ok: false, message: 'Too many submissions. Please try again in 15 minutes.' }, { status: 429 });
  }

  const raw = await req.text().catch(() => '');
  if (raw.length > 8192) {
    return NextResponse.json({ ok: false, message: 'Request payload too large.' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, message: 'Invalid JSON request.' }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Please check all fields.';
    return NextResponse.json({ ok: false, message: firstIssue }, { status: 400 });
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, message: 'Thank you. Your message has been received.' });
  }

  const saved = await persistContactInquiry({
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
    ipHash: hashToken(ip),
  });

  if (!saved.ok) {
    return NextResponse.json({ ok: false, message: saved.message }, { status: saved.status });
  }

  return NextResponse.json({
    ok: true,
    message: 'Thank you for reaching out. Our support team has received your inquiry.',
  });
}
