import { NextResponse } from "next/server";
import { getRoleDestination, ROLE_ROUTES } from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createMiddlewareClient } from "@/lib/supabase/middleware";
import {
  lookupProfileByUserId,
  ProfileLookupError,
} from "@/lib/auth/profile";
import { clearStaleSupabaseAuthCookies, getUserSafely } from "@/lib/auth/supabase-auth";

function copyCookies(source, target) {
  source.cookies.getAll().forEach(({ name, value, ...options }) => {
    target.cookies.set(name, value, options);
  });
}

function forbiddenResponse(request, refreshedResponse) {
  const response = NextResponse.redirect(new URL("/403", request.url));
  copyCookies(refreshedResponse, response);
  return response;
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const routeSegment = pathname.split("/")[1];
  const requiredRole = ROLE_ROUTES[routeSegment];

  if (!isSupabaseConfigured()) {
    return requiredRole
      ? NextResponse.redirect(new URL("/login", request.url))
      : NextResponse.next();
  }

  const { supabase, getResponse } = createMiddlewareClient(request);
  const { user, error: userError, staleRefreshToken } =
    await getUserSafely(supabase);

  if (staleRefreshToken) {
    const middlewareResponse = getResponse();
    const cookieNames = clearStaleSupabaseAuthCookies(request.cookies);
    const response = requiredRole
      ? NextResponse.redirect(new URL("/login", request.url))
      : NextResponse.next({ request });

    copyCookies(middlewareResponse, response);
    clearStaleSupabaseAuthCookies(request.cookies, response.cookies, cookieNames);
    return response;
  }

  if (userError && userError.name !== "AuthSessionMissingError") {
    console.info(
      "[CampusCare auth diagnostic]",
      JSON.stringify({
        event: "middleware_authenticated_user",
        case: "authentication_session_error",
        code: userError.name ?? "AUTH_ERROR",
        message: userError.message ?? null,
      }),
    );
    throw userError;
  }

  if (!user) {
    console.info(
      "[CampusCare auth diagnostic]",
      JSON.stringify({
        event: "middleware_authenticated_user",
        case: "authenticated_user_missing",
        userId: null,
      }),
    );
    if (requiredRole) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return getResponse();
  }

  console.info(
    "[CampusCare auth diagnostic]",
    JSON.stringify({
      event: "middleware_authenticated_user",
      case: "authenticated_user_found",
      userId: user.id,
    }),
  );

  const { profile, error: profileError } = await lookupProfileByUserId(
    supabase,
    user.id,
  );

  if (profileError) {
    throw new ProfileLookupError(profileError);
  }

  const role = profile?.role ?? null;

  if ((pathname === "/login" || pathname === "/register") && role) {
    const response = NextResponse.redirect(
      new URL(getRoleDestination(role), request.url),
    );
    copyCookies(getResponse(), response);
    return response;
  }

  if (requiredRole && role !== requiredRole) {
    return forbiddenResponse(request, getResponse());
  }

  return getResponse();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
