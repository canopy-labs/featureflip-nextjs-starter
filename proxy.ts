import { NextResponse, type NextRequest } from 'next/server';
import { VISITOR_COOKIE, VISITOR_HEADER } from '@/lib/visitor';

/**
 * Gives every visitor a stable ID before any page renders.
 *
 * Swap this for your real user ID once you have auth. Featureflip buckets percentage
 * rollouts by this ID, so the same visitor keeps seeing the same variation.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(VISITOR_COOKIE)) return NextResponse.next();

  const visitorId = crypto.randomUUID();
  const headers = new Headers(request.headers);
  headers.set(VISITOR_HEADER, visitorId);

  const response = NextResponse.next({ request: { headers } });
  response.cookies.set(VISITOR_COOKIE, visitorId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|ico)$).*)'],
};
