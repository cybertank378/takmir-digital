const DEV_FALLBACK_AUDIT_IP_SALT = "local-dev-audit-ip-salt-do-not-use-in-production";

/**
 * Returns the HMAC/hash salt for anonymizing client IP addresses in audit logs.
 * Enforces fail-fast in production if AUDIT_IP_SALT is missing or shorter than 32 chars.
 */
export function getAuditIpSalt(): string {
  const configured = process.env.AUDIT_IP_SALT?.trim() ?? "";
  if (configured.length >= 32) {
    return configured;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUDIT_IP_SALT wajib dikonfigurasi minimal 32 karakter pada environment produksi.",
    );
  }

  return configured || DEV_FALLBACK_AUDIT_IP_SALT;
}
