import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySession } from './lib/auth';

// Защита страниц кабинетов по ролям: школа не может открыть /admin, админ — /school.
export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  const required = pathname.startsWith('/admin') ? 'admin' : 'school';

  if (!session) {
    return NextResponse.redirect(new URL('/', req.url));
  }
  if (session.role !== required) {
    return NextResponse.redirect(new URL(session.role === 'admin' ? '/admin' : '/school', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/school/:path*'],
};
