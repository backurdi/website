import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const url = request.nextUrl.clone();

  if (pathname === '/email' || pathname.endsWith('/email')) {
    url.pathname = '/api/email';
    url.search = '';
    return NextResponse.rewrite(url);
  }

  if (
    pathname === '/email.txt' ||
    pathname.endsWith('/email.txt')
  ) {
    url.pathname = '/api/email';
    url.search = '?format=txt';
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/email',
    '/email.txt',
    '/en/email',
    '/en/email.txt',
  ],
};
