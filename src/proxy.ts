import { NextResponse, type NextRequest } from 'next/server';
import { CANONICAL_DOMAIN } from '@/lib/site';

/**
 * Redirects disabled web auth routes to /download, and optionally redirects vercel.app
 * aliases to the canonical custom domain when REDIRECT_VERCEL_DOMAIN=true.
 * Note: www <-> apex canonical redirects are handled at Vercel Domains edge level
 * to prevent edge/proxy redirect loops.
 */
export function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').toLowerCase().split(':')[0];

  if (
    process.env.REDIRECT_VERCEL_DOMAIN === 'true' &&
    (host === 'rentwala-web.vercel.app' || host === 'rentwala-web-akatsukiworld.vercel.app')
  ) {
    const dest = new URL(request.nextUrl.pathname + request.nextUrl.search, CANONICAL_DOMAIN);
    return NextResponse.redirect(dest, 308);
  }

  const path = request.nextUrl.pathname;
  if (path === '/login' || path.startsWith('/dashboard') || path.startsWith('/onboarding')) {
    const dest = request.nextUrl.clone();
    dest.pathname = '/download';
    dest.search = '';
    return NextResponse.redirect(dest, 308);
  }

  return NextResponse.next({ request });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|icon.svg|apple-icon.png|favicon.ico|\\.well-known/|images/|.*\\.(?:png|jpg|jpeg|svg|webp)$).*)'],
};
