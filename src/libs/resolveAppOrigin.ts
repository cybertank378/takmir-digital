const LOCALHOST_ORIGIN_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

function normalizeOrigin(raw: string): string {
  return raw.trim().replace(/\/+$/, "");
}

/**
 * Resolves the canonical public origin for QR codes and share links.
 *
 * Rules:
 * 1. Reads `NEXT_PUBLIC_APP_URL` from `.env` (inlined by Next.js at build time).
 * 2. If `NEXT_PUBLIC_APP_URL` was left as `localhost` / `127.0.0.1` at build time
 *    while the user is accessing the app from a real domain (e.g. `https://mosque.aksaventra.ai.id`),
 *    automatically uses `window.location.origin` so shared links never leak `localhost`.
 * 3. Falls back to `window.location.origin` in the browser or the configured fallback on the server.
 */
export function resolvePublicAppOrigin(
  configuredUrl = process.env.NEXT_PUBLIC_APP_URL,
  browserOrigin = typeof window !== "undefined" ? window.location.origin : undefined,
): string {
  const envOrigin = configuredUrl ? normalizeOrigin(configuredUrl) : "";
  const currentOrigin = browserOrigin ? normalizeOrigin(browserOrigin) : "";

  const isEnvLocal = envOrigin ? LOCALHOST_ORIGIN_REGEX.test(envOrigin) : false;
  const isBrowserLocal = currentOrigin ? LOCALHOST_ORIGIN_REGEX.test(currentOrigin) : true;

  if (envOrigin && (!isEnvLocal || isBrowserLocal)) {
    return envOrigin;
  }

  if (currentOrigin) {
    return currentOrigin;
  }

  return envOrigin || "https://takmir.ltmnu.or.id";
}

export function buildPublicMosqueProfileUrl(ltmnuCode: string): string {
  const origin = resolvePublicAppOrigin();
  return `${origin}/profil/${encodeURIComponent(ltmnuCode)}`;
}
