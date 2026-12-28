import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthController } from "@/modules/auth/infrastructure/http/AuthController";
import { SESSION_COOKIE_NAME } from "@/modules/auth/infrastructure/session/JoseSessionManager";
import type { AuditLogEntry, AuditLoggerPort } from "@/security/auditLogger";
import { authRateLimiters } from "@/security/rateLimiter";

describe("AuthController audit logging", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("logs AUTH_RATE_LIMITED with limiterKey and path when login is rate-limited (429)", async () => {
    const entries: AuditLogEntry[] = [];
    const auditLogger: AuditLoggerPort = {
      async log(entry) {
        entries.push(entry);
      },
    };

    vi.spyOn(authRateLimiters.login, "consume").mockResolvedValue({
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 42,
    });

    const controller = new AuthController(
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      auditLogger,
    );

    const request = new Request("http://localhost:3005/api/auth/login", {
      method: "POST",
      headers: {
        "x-forwarded-for": "203.0.113.10",
        "user-agent": "Vitest-Agent",
      },
      body: JSON.stringify({ identifier: "ahmad", password: "secret" }),
    });

    const response = await controller.login(request);

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("42");
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      action: "AUTH_RATE_LIMITED",
      entityType: "RateLimit",
      ipAddress: "203.0.113.10",
      userAgent: "Vitest-Agent",
      metadata: {
        limiterKey: "login",
        method: "POST",
        path: "/api/auth/login",
        retryAfterSeconds: 42,
        reason: "RATE_LIMIT_EXCEEDED",
      },
    });
  });

  it("logs AUTH_SESSION_INVALID when me() receives a stale session cookie", async () => {
    const entries: AuditLogEntry[] = [];
    const auditLogger: AuditLoggerPort = {
      async log(entry) {
        entries.push(entry);
      },
    };

    const controller = new AuthController(
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      auditLogger,
    );

    const request = new NextRequest("http://localhost:3005/api/auth/me", {
      headers: {
        cookie: `${SESSION_COOKIE_NAME}=expired-token-value`,
        "x-forwarded-for": "198.51.100.5",
        "user-agent": "Vitest-Browser",
      },
    });

    const response = controller.me(null, request);
    await Promise.resolve();

    expect(response.status).toBe(401);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      action: "AUTH_SESSION_INVALID",
      entityType: "Session",
      ipAddress: "198.51.100.5",
      userAgent: "Vitest-Browser",
      metadata: {
        reason: "EXPIRED_OR_REVOKED_SESSION_COOKIE",
      },
    });
  });

  it("never breaks HTTP 429 response if auditLogger.log throws", async () => {
    const auditLogger: AuditLoggerPort = {
      async log() {
        throw new Error("DB connection lost");
      },
    };

    vi.spyOn(authRateLimiters.login, "consume").mockResolvedValue({
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 30,
    });

    const controller = new AuthController(
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      auditLogger,
    );

    const request = new Request("http://localhost:3005/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier: "ahmad", password: "secret" }),
    });

    const response = await controller.login(request);
    expect(response.status).toBe(429);
  });
});
