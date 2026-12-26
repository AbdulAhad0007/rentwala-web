import { NextResponse, type NextRequest } from 'next/server';
import { passwordSchema } from '@/lib/shared/validation';
import { appLoginUrl, getClientIp, hashToken, ipAllowed, isTokenShape, isTrustedOrigin } from '@/lib/passwordReset';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LINK_ERRORS: Record<string, string> = {
  expired: 'This link has expired (links work for 10 minutes). Please request a new one.',
  used: 'This link has already been used. Please request a new one.',
  invalid: 'This link is not valid. Please request a new one.',
};

export async function POST(req: NextRequest) {
  if (!isTrustedOrigin(req)) {
    return NextResponse.json({ ok: false, message: 'Forbidden origin.' }, { status: 403 });
  }
  const ip = getClientIp(req);
  if (!ipAllowed(`confirm:${ip}`, 20)) {
    return NextResponse.json({ ok: false, message: 'Too many attempts. Please wait a few minutes.' }, { status: 429 });
  }

  const raw = await req.text().catch(() => '');
  if (raw.length > 4096) {
    return NextResponse.json({ ok: false, message: 'Request payload too large.' }, { status: 413 });
  }
  let body: { token?: unknown; password?: unknown; confirm?: unknown } | null = null;
  try {
    body = JSON.parse(raw) as { token?: unknown; password?: unknown; confirm?: unknown };
  } catch {
    body = null;
  }

  if (!isTokenShape(body?.token)) return NextResponse.json({ ok: false, code: 'invalid', message: LINK_ERRORS.invalid }, { status: 400 });

  const pw = passwordSchema.safeParse(typeof body?.password === 'string' ? body.password : '');
  if (!pw.success) return NextResponse.json({ ok: false, message: pw.error.issues[0]?.message ?? 'Choose a stronger password' }, { status: 400 });
  if (body?.confirm !== body?.password) return NextResponse.json({ ok: false, message: 'Passwords do not match' }, { status: 400 });

  const sb = createAdminClient();
  const { data: userId, error } = await sb.rpc('pw_reset_consume', { p_token_hash: hashToken(body.token) });
  if (error || !userId) {
    const code = (error as { hint?: string } | null)?.hint ?? 'invalid';
    return NextResponse.json({ ok: false, code, message: LINK_ERRORS[code] ?? LINK_ERRORS.invalid }, { status: 410 });
  }

  const upd = await sb.auth.admin.updateUserById(userId as string, { password: pw.data });
  if (upd.error) {
    console.error('[password-reset] update failed', upd.error.message);
    return NextResponse.json({ ok: false, message: 'Could not update the password. Please request a new link.' }, { status: 500 });
  }
  await sb.rpc('pw_reset_finish', { p_user: userId });
  return NextResponse.json({ ok: true, redirectTo: appLoginUrl() });
}
