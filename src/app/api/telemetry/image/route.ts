import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isTrustedOrigin } from '@/lib/passwordReset';
import { enforceDiscoveryRateLimit } from '@/lib/services/discovery';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const schema = z.object({
  surface: z.enum(['app', 'web', 'admin']),
  status: z.enum(['error', 'fallback']).default('error'),
  bucket: z.string().trim().max(40).optional(),
  reason: z.string().trim().max(240).optional(),
});

export async function POST(req: NextRequest) {
  if (!isTrustedOrigin(req)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const rl = await enforceDiscoveryRateLimit(req, 'telemetry:image', 30, 60);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  try {
    const admin = createAdminClient();
    await admin.from('image_telemetry_events').insert({
      surface: parsed.data.surface,
      status: parsed.data.status,
      bucket: parsed.data.bucket ?? null,
      reason: parsed.data.reason ?? null,
    });
  } catch {
    /* telemetry must remain non-blocking even when service-role key is unset locally */
  }

  return NextResponse.json({ ok: true });
}
