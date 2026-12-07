function addHostFromUrl(target: Set<string>, rawUrl: string | undefined): void {
  if (!rawUrl) {
    return;
  }
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.host) {
      target.add(parsed.host);
    }
  } catch {
    // Ignore invalid environment URL entries
  }
}

function getAllowedHosts(request: Request): Set<string> {
  const allowed = new Set<string>();

  const hostHeader = request.headers.get("host")?.trim();
  if (hostHeader) {
    allowed.add(hostHeader);
  }

  if (process.env.TRUST_PROXY === "true") {
    const forwardedHost = request.headers.get("x-forwarded-host")?.trim();
    if (forwardedHost) {
      allowed.add(forwardedHost);
    }
  }

  addHostFromUrl(allowed, process.env.APP_ORIGIN);
  addHostFromUrl(allowed, process.env.NEXT_PUBLIC_APP_URL);

  return allowed;
}

export function isAllowedMutationOrigin(request: Request): boolean {
  const allowedHosts = getAllowedHosts(request);

  const originHeader = request.headers.get("origin");
  if (originHeader) {
    if (allowedHosts.size === 0) {
      return false;
    }
    try {
      const parsedOrigin = new URL(originHeader);
      return allowedHosts.has(parsedOrigin.host);
    } catch {
      return false;
    }
  }

  const refererHeader = request.headers.get("referer");
  if (refererHeader) {
    if (allowedHosts.size === 0) {
      return false;
    }
    try {
      const parsedReferer = new URL(refererHeader);
      return allowedHosts.has(parsedReferer.host);
    } catch {
      return false;
    }
  }

  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return false;
  }

  return true;
}
