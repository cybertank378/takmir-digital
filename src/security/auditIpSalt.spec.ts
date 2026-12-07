import { afterEach, describe, expect, it, vi } from "vitest";
import { getAuditIpSalt } from "@/security/auditIpSalt";

describe("getAuditIpSalt", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("throws in production when AUDIT_IP_SALT is missing or shorter than 32 characters", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUDIT_IP_SALT", "");
    expect(() => getAuditIpSalt()).toThrow("AUDIT_IP_SALT wajib dikonfigurasi");

    vi.stubEnv("AUDIT_IP_SALT", "too-short");
    expect(() => getAuditIpSalt()).toThrow("AUDIT_IP_SALT wajib dikonfigurasi");
  });

  it("returns configured salt when at least 32 characters in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    const strongSalt = "a".repeat(32);
    vi.stubEnv("AUDIT_IP_SALT", strongSalt);
    expect(getAuditIpSalt()).toBe(strongSalt);
  });

  it("falls back safely in non-production environments", () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("AUDIT_IP_SALT", "");
    expect(getAuditIpSalt().length).toBeGreaterThanOrEqual(32);
  });
});
