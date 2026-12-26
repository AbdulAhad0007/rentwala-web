import { NextResponse } from 'next/server';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

/** Health probe used by AWS ALB / ECS Fargate / App Runner / monitoring checks. */
export async function GET() {
  return NextResponse.json({
    ok: true,
    service: '@rentwala/web',
    provider: env.provider,
    configured: env.configured,
    timestamp: new Date().toISOString(),
  });
}
