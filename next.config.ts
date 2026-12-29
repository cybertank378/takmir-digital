import path from "node:path";
import type { NextConfig } from "next";
import packageJson from "./package.json";

const extraDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

interface R2PublicTarget {
  readonly protocol: "http" | "https";
  readonly hostname: string;
  readonly origin: string;
}

function normalizeUrlScheme(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("https//")) return `https://${trimmed.slice("https//".length)}`;
  if (trimmed.startsWith("http//")) return `http://${trimmed.slice("http//".length)}`;
  return trimmed;
}

function resolveR2PublicTargets(): R2PublicTarget[] {
  const byOrigin = new Map<string, R2PublicTarget>();
  const rawUrls = [
    process.env.R2_PUBLIC_URL,
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL,
    process.env.NEXT_PUBLIC_STORAGE_PUBLIC_URL,
  ];

  for (const raw of rawUrls) {
    if (!raw?.trim()) continue;
    try {
      const parsed = new URL(normalizeUrlScheme(raw));
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        byOrigin.set(parsed.origin, {
          protocol: parsed.protocol === "http:" ? "http" : "https",
          hostname: parsed.hostname,
          origin: parsed.origin,
        });
      }
    } catch {
      // Ignore malformed env URL
    }
  }

  const host = process.env.CLOUDFLARE_R2_PUBLIC_HOST?.trim();
  if (host) {
    const origin = `https://${host}`;
    byOrigin.set(origin, {
      protocol: "https",
      hostname: host,
      origin,
    });
  }

  return Array.from(byOrigin.values());
}

const r2Targets = resolveR2PublicTargets();
const r2Origins = r2Targets.map((target) => target.origin);

const imgSrcDirective = ["'self'", "data:", "blob:", "https://*.r2.dev", ...r2Origins].join(" ");

const contentSecurityPolicy = [
  "default-src 'self'",
  `img-src ${imgSrcDirective}`,
  `media-src 'self' blob: https://*.r2.dev ${r2Origins.join(" ")}`.trim(),
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
      ...r2Targets.map((target) => ({
        protocol: target.protocol,
        hostname: target.hostname,
      })),
    ],
  },
  allowedDevOrigins: Array.from(new Set(["192.168.88.8", ...extraDevOrigins])),
  turbopack: {
    root: path.resolve(__dirname),
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
    staleTimes: {
      dynamic: 0,
      static: 30,
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
        ],
      },
      {
        source: "/api/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          },
          {
            key: "CDN-Cache-Control",
            value: "no-store",
          },
          {
            key: "Pragma",
            value: "no-cache",
          },
          {
            key: "Expires",
            value: "0",
          },
        ],
      },
      {
        source: "/dashboard/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, max-age=0",
          },
          {
            key: "CDN-Cache-Control",
            value: "no-store",
          },
        ],
      },
      ...(process.env.NODE_ENV !== "production"
        ? [
            {
              source: "/_next/static/(.*)",
              headers: [
                {
                  key: "CDN-Cache-Control",
                  value: "no-store",
                },
                {
                  key: "Cloudflare-CDN-Cache-Control",
                  value: "no-store",
                },
              ],
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
