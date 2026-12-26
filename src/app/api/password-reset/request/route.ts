import { NextResponse, type NextRequest } from 'next/server';
import { email as emailSchema } from '@rentwala/validation';
import { emailJsConfigured, sendEmail } from '@/lib/emailjs';
import { getClientIp, hashToken, ipAllowed, isTrustedOrigin, linkBase, newToken, RESET_MINUTES } from '@/lib/passwordReset';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Same answer whether or not the email exists, so the form can't be used to discover accounts. */
const GENERIC = `If an account exists for this email, a reset link has been sent. It works for ${RESET_MINUTES} minutes.`;

export async function POST(req: NextRequest) {
  if (!isTrustedOrigin(req)) {
    return NextResponse.json({ ok: false, message: 'Forbidden origin.' }, { status: 403 });
  }
  const ip = getClientIp(req);
  if (!ipAllowed(ip)) {
    return NextResponse.json({ ok: false, message: 'Too many requests. Please try again in 15 minutes.' }, { status: 429 });
  }

  const raw = await req.text().catch(() => '');
  if (raw.length > 2048) {
    return NextResponse.json({ ok: false, message: 'Request payload too large.' }, { status: 413 });
  }
  let body: { email?: unknown } | null = null;
  try {
    body = JSON.parse(raw) as { email?: unknown };
  } catch {
    body = null;
  }

  const parsed = emailSchema.safeParse(typeof body?.email === 'string' ? body.email : '');
  if (!parsed.success) return NextResponse.json({ ok: false, message: 'Enter a valid email address.' }, { status: 400 });

  const token = newToken();
  const sb = createAdminClient();
  const { data, error } = await sb.rpc('pw_reset_create', { p_email: parsed.data, p_token_hash: hashToken(token), p_ip: ip });
  if (error) {
    console.error('[password-reset] create failed', error.message);
    return NextResponse.json({ ok: false, message: 'Something went wrong. Please try again.' }, { status: 500 });
  }

  const account = data as { email: string; full_name: string | null; rate_limited?: boolean } | null;
  if (account?.rate_limited) {
    return NextResponse.json({ ok: false, message: 'Too many reset requests. Please try again in 15 minutes.' }, { status: 429 });
  }
  if (!account) return NextResponse.json({ ok: true, message: GENERIC });

  const link = `${linkBase(req.nextUrl.origin)}/reset-password?token=${token}`;
  if (!emailJsConfigured()) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[password-reset] EmailJS not configured — dev link:', link);
      return NextResponse.json({ ok: true, message: GENERIC, devLink: link });
    }
    return NextResponse.json({ ok: false, message: 'Email sending is not set up yet. Please contact support.' }, { status: 503 });
  }

  try {
    await sendEmail({
      to_email: account.email,
      to_name: account.full_name?.split(' ')[0] || 'there',
      reset_link: link,
      expiry_minutes: String(RESET_MINUTES),
      app_name: 'RentWala',
    });
  } catch (e) {
    console.error('[password-reset] email failed', e instanceof Error ? e.message : e);
    await sb.rpc('log_client_event', {
      p_level: 'error',
      p_source: 'web',
      p_message: 'Password reset email could not be sent',
      p_context: { reason: e instanceof Error ? e.message : String(e) },
    });
    return NextResponse.json({ ok: false, message: 'We could not send the email right now. Please try again in a minute.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true, message: GENERIC });
}
