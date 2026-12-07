import { describe, expect, it } from "vitest";
import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { ForbiddenError, UnauthorizedError } from "@/core/errors/DomainError";
import { LoginUseCase } from "@/modules/auth/application/usecases/LoginUseCase";
import { LogoutUseCase } from "@/modules/auth/application/usecases/LogoutUseCase";
import type { SessionManagerPort } from "@/modules/auth/domain/interfaces/AuthPorts";
import { UserEntity } from "@/modules/users/domain/entities/UserEntity";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type { AuditLogEntry, AuditLoggerPort } from "@/security/auditLogger";

describe("LoginUseCase & LogoutUseCase", () => {
  const createDeps = (status: "AKTIF" | "MENUNGGU_VERIFIKASI_EMAIL" | "NONAKTIF" = "AKTIF") => {
    const now = new Date("2026-12-06T10:00:00Z");
    const user = UserEntity.reconstitute("u-1", {
      name: "Ahmad",
      email: "ahmad@masjid.or.id",
      username: "ahmad",
      phone: "081234567890",
      passwordHash: "$argon2id$ValidPassword123",
      role: "PENGURUS_MASJID",
      status,
      sessionVersion: 2,
      mosqueId: "mosque-1",
      mosqueName: "Masjid Al-Ittihad",
      emailVerifiedAt: status === "AKTIF" ? now : null,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    });

    let cookieToken: string | null = null;
    const auditLogs: AuditLogEntry[] = [];

    const userRepo: UserRepositoryPort = {
      async findById() {
        return user;
      },
      async findByEmail(email) {
        return email === user.email ? user : null;
      },
      async findByUsername(username) {
        return username === user.username ? user : null;
      },
      async findByEmailOrUsername(identifier) {
        return identifier === user.email || identifier === user.username ? user : null;
      },
      async findMany() {
        return [];
      },
      async getDashboardStats() {
        return {
          totalAccounts: 1,
          superAdminCount: 0,
          adminLtmnuCount: 0,
          pengurusMasjidCount: 1,
        };
      },
      async create() {
        return user;
      },
      async update() {
        return user;
      },
      async updateLastLogin() {},
      async mosqueExists() {
        return true;
      },
    };

    const hasher: PasswordHasherPort = {
      async hash(p) {
        return `$argon2id$${p}`;
      },
      async verify(h, p) {
        return h === `$argon2id$${p}`;
      },
    };

    const sessionManager: SessionManagerPort = {
      async signSession(payload) {
        return `jwt:${payload.userId}:v${payload.sessionVersion}`;
      },
      async verifySession() {
        return null;
      },
      async setSessionCookie(token) {
        cookieToken = token;
      },
      async clearSessionCookie() {
        cookieToken = null;
      },
    };

    const auditLogger: AuditLoggerPort = {
      async log(entry) {
        auditLogs.push(entry);
      },
    };

    return {
      getCookieToken: () => cookieToken,
      auditLogs,
      loginUseCase: new LoginUseCase(userRepo, hasher, sessionManager, auditLogger),
      logoutUseCase: new LogoutUseCase(sessionManager, auditLogger),
    };
  };

  it("logs in with username/email and sets session cookie", async () => {
    // Arrange
    const { loginUseCase, getCookieToken, auditLogs } = createDeps("AKTIF");

    // Act
    const res = await loginUseCase.execute(
      { identifier: "ahmad", password: "ValidPassword123" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(true);
    expect(getCookieToken()).toBe("jwt:u-1:v2");
    expect(auditLogs[0]?.action).toBe("AUTH_LOGIN_SUCCESS");
  });

  it("rejects wrong password with UnauthorizedError and records audit log", async () => {
    // Arrange
    const { loginUseCase, auditLogs } = createDeps("AKTIF");

    // Act
    const res = await loginUseCase.execute(
      { identifier: "ahmad@masjid.or.id", password: "WrongPassword123" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toBeInstanceOf(UnauthorizedError);
    expect(auditLogs[0]?.action).toBe("AUTH_LOGIN_FAILED");
  });

  it("rejects unverified or inactive account with ForbiddenError", async () => {
    // Arrange
    const { loginUseCase } = createDeps("MENUNGGU_VERIFIKASI_EMAIL");

    // Act
    const res = await loginUseCase.execute(
      { identifier: "ahmad", password: "ValidPassword123" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toBeInstanceOf(ForbiddenError);
  });

  it("rejects unknown user with UnauthorizedError and inactive user with ForbiddenError", async () => {
    // Arrange
    const { loginUseCase } = createDeps("NONAKTIF");

    // Act
    const unknownRes = await loginUseCase.execute(
      { identifier: "nonexistent", password: "ValidPassword123" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    const inactiveRes = await loginUseCase.execute(
      { identifier: "ahmad", password: "ValidPassword123" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(unknownRes.ok).toBe(false);
    if (!unknownRes.ok) expect(unknownRes.error).toBeInstanceOf(UnauthorizedError);
    expect(inactiveRes.ok).toBe(false);
    if (!inactiveRes.ok) expect(inactiveRes.error).toBeInstanceOf(ForbiddenError);
  });

  it("clears session cookie on logout", async () => {
    // Arrange
    const { loginUseCase, logoutUseCase, getCookieToken } = createDeps("AKTIF");
    await loginUseCase.execute(
      { identifier: "ahmad", password: "ValidPassword123" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Act
    const res = await logoutUseCase.execute(
      {
        userId: "u-1",
        role: "PENGURUS_MASJID",
        mosqueId: "mosque-1",
        sessionVersion: 2,
        name: "Ahmad",
        email: "ahmad@masjid.or.id",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(true);
    expect(getCookieToken()).toBeNull();
  });
});
