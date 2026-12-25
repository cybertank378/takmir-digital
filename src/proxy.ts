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

function normalizeUrlScheme(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("https//")) return `https://${trimmed.slice("https//".length)}`;
  if (trimmed.startsWith("http//")) return `http://${trimmed.slice("http//".length)}`;
  return trimmed;
}

function resolveR2Origins(): string[] {
  const origins = new Set<string>(["https://*.r2.dev"]);
  const rawUrls = [
    process.env.R2_PUBLIC_URL,
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL,
    process.env.NEXT_PUBLIC_STORAGE_PUBLIC_URL,
  ];
  for (const raw of rawUrls) {
    const trimmed = raw?.trim();
    if (!trimmed) continue;
    try {
      origins.add(new URL(normalizeUrlScheme(trimmed)).origin);
    } catch {
      // Ignore malformed env URL
    }
  }
  const host = process.env.CLOUDFLARE_R2_PUBLIC_HOST?.trim();
  if (host) {
    origins.add(`https://${host}`);
  }
  return Array.from(origins);
}

function buildContentSecurityPolicy(nonce: string): string {
  const isProd = process.env.NODE_ENV === "production";
  const r2Origins = resolveR2Origins();
  const imgSrc = [
    "'self'",
    "data:",
    "blob:",
    "https://*.tile.openstreetmap.org",
    ...r2Origins,
  ].join(" ");
  const mediaSrc = ["'self'", "blob:", ...r2Origins].join(" ");
  const connectSrc = [
    "'self'",
    "https://*.tile.openstreetmap.org",
    "https://cloudflareinsights.com",
    ...r2Origins,
    ...(isProd ? [] : ["ws:", "wss:"]),
  ].join(" ");

  return [
    "default-src 'self'",
    isProd
      ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://static.cloudflareinsights.com`
      : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imgSrc}`,
    `media-src ${mediaSrc}`,
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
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

  if (pathname.startsWith("/dashboard")) {
    const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionFromCookie(rawToken);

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
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.headers.set("Content-Security-Policy", cspHeader);

  if (
    AUTH_ROUTES.has(pathname) &&
    request.nextUrl.searchParams.get("reason") === "session_expired" &&
    request.cookies.has(SESSION_COOKIE_NAME)
  ) {
    response.cookies.delete(SESSION_COOKIE_NAME);
  }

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
