import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // If a Supabase auth email/OAuth link lands on /?code=..., forward cleanly to /auth/callback
  if (pathname === '/' && request.nextUrl.searchParams.has('code')) {
    const cbUrl = request.nextUrl.clone();
    cbUrl.pathname = '/auth/callback';
    if (!cbUrl.searchParams.has('next')) {
      cbUrl.searchParams.set('next', '/dashboard');
    }
    return NextResponse.redirect(cbUrl);
  }

  // Legacy standalone landing tools are no longer accessible; route straight to /dashboard
  const legacyPublicPaths = [
    '/library',
    '/career-path',
    '/social-media',
    '/cuedeck',
    '/slides',
    '/courses',
  ];
  if (legacyPublicPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    const dashUrl = request.nextUrl.clone();
    dashUrl.pathname = '/dashboard';
    dashUrl.search = '';
    return NextResponse.redirect(dashUrl);
  }

  // Protect /case-studio behind Supabase Auth (signed-in dashboard users can open cases seamlessly)
  if (!user && pathname.startsWith('/case-studio')) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('next', `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect already-signed-in users away from /login into /dashboard
  if (user && pathname === '/login') {
    const dashUrl = request.nextUrl.clone();
    dashUrl.pathname = '/dashboard';
    dashUrl.search = '';
    return NextResponse.redirect(dashUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/login',
    '/case-studio/:path*',
    '/library/:path*',
    '/career-path/:path*',
    '/social-media/:path*',
    '/cuedeck/:path*',
    '/slides/:path*',
    '/courses/:path*',
    '/api/admin/:path*',
    '/api/assignments/:path*',
  ],
};
