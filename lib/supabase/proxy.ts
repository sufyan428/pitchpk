import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { env } from '@/lib/env';
import type { Database } from '@/types/supabase';

/** Routes that require an authenticated session. */
const PROTECTED_PREFIXES = ['/dashboard'];

/** Routes that an authenticated user should never see. */
const AUTH_ONLY_PREFIXES = ['/login', '/signup'];

function matches(pathname: string, prefixes: string[]) {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Refreshes the Supabase auth cookies on every request and enforces
 * route-level access.
 *
 * Without this the access token silently expires: the app kept rendering
 * a "logged in" shell while every query came back empty. Token refresh has
 * to happen in the proxy because Server Components cannot write cookies.
 *
 * This is a convenience gate, not the security boundary — every protected
 * page also resolves the user server-side, so a proxy bypass still cannot
 * hand an unauthenticated visitor any data.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    env.supabaseUrl,
    env.supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Validates the JWT against the Auth server and rotates it when needed.
  // Must run before any redirect so refreshed cookies are always persisted.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;

  if (!user && matches(pathname, PROTECTED_PREFIXES)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/login';
    redirectUrl.search = '';
    redirectUrl.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(redirectUrl);
  }

  if (user && matches(pathname, AUTH_ONLY_PREFIXES)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/dashboard';
    redirectUrl.search = '';
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}
