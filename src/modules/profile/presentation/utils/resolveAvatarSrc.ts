function normalizePublicBaseUrl(): string | null {
    const raw =
        process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.trim() ||
        (process.env.NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_HOST?.trim()
            ? `https://${process.env.NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_HOST.trim()}`
            : "");

    const cleaned = raw.replace(/\/+$/, "");
    if (!cleaned) {
        return null;
    }
    if (!cleaned.startsWith("https://") && !cleaned.startsWith("http://")) {
        return null;
    }
    return cleaned;
}

export function resolveAvatarSrc(avatar: string | null | undefined, version: number): string | null {
    const trimmed = avatar?.trim();
    if (!trimmed) {
        return null;
    }

    if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
        const separator = trimmed.includes("?") ? "&" : "?";
        return `${trimmed}${separator}v=${version}`;
    }

    const publicBase = normalizePublicBaseUrl();
    if (publicBase) {
        const cleanKey = trimmed.replace(/^\/+/, "");
        return `${publicBase}/${cleanKey}?v=${version}`;
    }

    return `/api/profile/me/avatar?v=${version}`;
}