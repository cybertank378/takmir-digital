import { jwtVerify } from "jose";
import { type NextRequest, NextResponse } from "next/server";
import type { UserRole } from "@/libs/enums";
import { canAccessRoute } from "@/security/fieldGuard";
import { roleConfig } from "@/security/rbacConfig";

const SESSION_COOKIE_NAME = "takmir_session";

const AUTH_ROUTES = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
]);

function isValidUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && Object.hasOwn(roleConfig, value);
}

function buildContentSecurityPolicy(nonce: string): string {
  const isProd = process.env.NODE_ENV === "production";
  return [
    "default-src 'self'",
    isProd
      ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://static.cloudflareinsights.com`
      : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.tile.openstreetmap.org",
    "font-src 'self' data:",
    isProd
      ? "connect-src 'self' https://*.tile.openstreetmap.org https://cloudflareinsights.com"
      : "connect-src 'self' https://*.tile.openstreetmap.org https://cloudflareinsights.com ws: wss:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

async function verifySessionFromCookie(
  token: string | undefined,
): Promise<{ readonly role: UserRole } | null> {
  if (!token) {
    return null;
  }

  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    return null;
  }

  try {
    const key = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (!isValidUserRole(payload.role)) {
      return null;
    }
    return { role: payload.role };
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const nonce = btoa(crypto.randomUUID());
  const cspHeader = buildContentSecurityPolicy(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);

  if (pathname.startsWith("/dashboard") || AUTH_ROUTES.has(pathname)) {
    const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionFromCookie(rawToken);

    if (pathname.startsWith("/dashboard")) {
      if (!session) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("next", pathname);
        const response = NextResponse.redirect(loginUrl);
        response.headers.set("Content-Security-Policy", cspHeader);
        if (rawToken) {
          response.cookies.delete(SESSION_COOKIE_NAME);
        }
        return response;
      }

      if (!canAccessRoute(session.role, pathname)) {
        const response = NextResponse.redirect(new URL("/dashboard", request.url));
        response.headers.set("Content-Security-Policy", cspHeader);
        return response;
      }
    } else if (AUTH_ROUTES.has(pathname) && session) {
      const response = NextResponse.redirect(new URL("/dashboard", request.url));
      response.headers.set("Content-Security-Policy", cspHeader);
      return response;
    }
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.headers.set("Content-Security-Policy", cspHeader);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
