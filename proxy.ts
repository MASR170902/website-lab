import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getAdminSession } from '@/lib/session';

const NO_STORE_CACHE = 'no-store, no-cache, must-revalidate';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/login') {
    const res = NextResponse.redirect(new URL('/admin/login', request.url), 308);
    res.headers.set('Cache-Control', NO_STORE_CACHE);
    return res;
  }

  if (pathname === '/admin/login') {
    const res = NextResponse.next();
    res.headers.set('Cache-Control', NO_STORE_CACHE);
    return res;
  }

  if (pathname.startsWith('/admin')) {
    const session = await getAdminSession(request.cookies.get('admin_session')?.value);
    if (!session.authenticated || session.role !== 'admin') {
      const res = NextResponse.redirect(new URL('/admin/login', request.url));
      res.headers.set('Cache-Control', NO_STORE_CACHE);
      return res;
    }
    const res = NextResponse.next();
    res.headers.set('Cache-Control', NO_STORE_CACHE);
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/login', '/admin/:path*'],
};
