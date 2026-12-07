import { afterEach, describe, expect, it } from "vitest";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

const ORIGINAL_ENV = { ...process.env };

describe("isAllowedMutationOrigin", () => {
  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it("allows same-origin non-browser requests without Origin, Referer, or cross-site fetch header", () => {
    const req = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
    });
    expect(isAllowedMutationOrigin(req)).toBe(true);
  });

  it("allows matching Origin and Host headers", () => {
    const req = new Request("https://takmir.ltmnu.or.id/api/auth/login", {
      method: "POST",
      headers: {
        origin: "https://takmir.ltmnu.or.id",
        host: "takmir.ltmnu.or.id",
      },
    });
    expect(isAllowedMutationOrigin(req)).toBe(true);
  });

  it("rejects mismatched or malformed Origin header", () => {
    const mismatch = new Request("https://takmir.ltmnu.or.id/api/auth/login", {
      method: "POST",
      headers: {
        origin: "https://evil.example.com",
        host: "takmir.ltmnu.or.id",
      },
    });
    const malformed = new Request("https://takmir.ltmnu.or.id/api/auth/login", {
      method: "POST",
      headers: {
        origin: "not-a-valid-url",
        host: "takmir.ltmnu.or.id",
      },
    });

    expect(isAllowedMutationOrigin(mismatch)).toBe(false);
    expect(isAllowedMutationOrigin(malformed)).toBe(false);
  });

  it("validates Referer fallback when Origin is absent and blocks sec-fetch-site cross-site", () => {
    const validReferer = new Request("https://takmir.ltmnu.or.id/api/auth/login", {
      method: "POST",
      headers: {
        referer: "https://takmir.ltmnu.or.id/login",
        host: "takmir.ltmnu.or.id",
      },
    });
    const evilReferer = new Request("https://takmir.ltmnu.or.id/api/auth/login", {
      method: "POST",
      headers: {
        referer: "https://evil.example.com/phish",
        host: "takmir.ltmnu.or.id",
      },
    });
    const crossSiteFetch = new Request("https://takmir.ltmnu.or.id/api/auth/login", {
      method: "POST",
      headers: {
        "sec-fetch-site": "cross-site",
      },
    });

    expect(isAllowedMutationOrigin(validReferer)).toBe(true);
    expect(isAllowedMutationOrigin(evilReferer)).toBe(false);
    expect(isAllowedMutationOrigin(crossSiteFetch)).toBe(false);
  });

  it("rejects spoofed x-forwarded-host when TRUST_PROXY is not enabled and respects APP_ORIGIN", () => {
    delete process.env.TRUST_PROXY;
    const spoofed = new Request("https://takmir.ltmnu.or.id/api/auth/login", {
      method: "POST",
      headers: {
        origin: "https://evil.example.com",
        host: "takmir.ltmnu.or.id",
        "x-forwarded-host": "evil.example.com",
      },
    });
    expect(isAllowedMutationOrigin(spoofed)).toBe(false);

    process.env.APP_ORIGIN = "https://portal.ltmnu.or.id";
    const allowedViaEnv = new Request("https://portal.ltmnu.or.id/api/auth/login", {
      method: "POST",
      headers: {
        origin: "https://portal.ltmnu.or.id",
      },
    });
    expect(isAllowedMutationOrigin(allowedViaEnv)).toBe(true);
  });
});
