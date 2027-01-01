import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, PREVIEW_COOKIE_NAME } from "@/lib/supabase/config";

const PUBLIC_PATHS = ["/login", "/auth/callback"];

function copyCookies(source: NextResponse, target: NextResponse) {
  source.cookies.getAll().forEach((cookie) => {
    target.cookies.set(cookie);
  });
  return target;
}

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // If Supabase redirects an OAuth or email-verification PKCE `code` to `/` or `/login`
  // instead of `/auth/callback`, forward it directly to `/auth/callback` so login completes and lands on `/`.
  if (pathname !== "/auth/callback" && searchParams.has("code")) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = "/auth/callback";
    return NextResponse.redirect(callbackUrl);
  }

  const isPublicPath = PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );

  // Let `/auth/callback` run untouched so it can exchange the code and set auth cookies cleanly.
  if (pathname === "/auth/callback" || pathname.startsWith("/auth/callback/")) {
    return NextResponse.next({ request });
  }

  const isPreviewMode = request.cookies.get(PREVIEW_COOKIE_NAME)?.value === "1";

  let response = NextResponse.next({
    request,
  });

  let hasLiveUser = false;

  if (isSupabaseConfigured()) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            response = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    hasLiveUser = Boolean(user);
  }

  const isAllowed = hasLiveUser || isPreviewMode;

  // Unauthenticated users are always redirected cleanly to `/login`
  if (!isAllowed && !isPublicPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return copyCookies(response, NextResponse.redirect(loginUrl));
  }

  // Authenticated users visiting `/login` are always redirected straight to Home (`/`)
  if (isAllowed && pathname === "/login") {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return copyCookies(response, NextResponse.redirect(homeUrl));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|demo-memories/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
