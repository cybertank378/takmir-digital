export function resolveAvatarSrc(
  avatar: string | null | undefined,
  version: number | string = 0,
): string | null {
  const trimmed = avatar?.trim();
  if (!trimmed) {
    return null;
  }

  const versionParam = encodeURIComponent(`${trimmed}-${version}`);

  if (trimmed.startsWith("https://") || trimmed.startsWith("http://") || trimmed.startsWith("/")) {
    const separator = trimmed.includes("?") ? "&" : "?";
    return `${trimmed}${separator}v=${versionParam}`;
  }

  // Stream via authenticated same-origin endpoint backed directly by Cloudflare R2
  return `/api/profile/me/avatar?v=${versionParam}`;
}
