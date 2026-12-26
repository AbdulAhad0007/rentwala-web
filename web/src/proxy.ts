import { NextResponse, type NextRequest } from 'next/server';
import { CANONICAL_DOMAIN } from '@/lib/site';

/**
 * Handles canonical domain redirects (www -> apex, plus optional vercel.app -> apex
 * once DNS verification is active) and redirects disabled web auth routes to /download.
 */
export function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').toLowerCase().split(':')[0];

  if (host === 'www.rantwala.in') {
    const dest = new URL(request.nextUrl.pathname + request.nextUrl.search, CANONICAL_DOMAIN);
    return NextResponse.redirect(dest, 308);
  }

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
