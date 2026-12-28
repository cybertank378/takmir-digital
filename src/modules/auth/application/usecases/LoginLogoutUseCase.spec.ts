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

    let currentSessionVersion = 2;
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
      async delete() {},
      async updateLastLogin() {},
      async rotateSessionOnLogin() {
        currentSessionVersion += 1;
        return currentSessionVersion;
      },
      async incrementSessionVersion() {
        currentSessionVersion += 1;
        return currentSessionVersion;
      },
      async mosqueExists() {
        return true;
      },
      async districtExists() {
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
      getSessionVersion: () => currentSessionVersion,
      auditLogs,
      loginUseCase: new LoginUseCase(userRepo, hasher, sessionManager, auditLogger),
      logoutUseCase: new LogoutUseCase(userRepo, sessionManager, auditLogger),
    };
  };

  it("logs in with username/email, rotates sessionVersion, and sets session cookie", async () => {
    // Arrange
    const { loginUseCase, getCookieToken, getSessionVersion, auditLogs } = createDeps("AKTIF");

    // Act
    const res = await loginUseCase.execute(
      { identifier: "ahmad", password: "ValidPassword123" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(true);
    expect(getSessionVersion()).toBe(3);
    expect(getCookieToken()).toBe("jwt:u-1:v3");
    expect(auditLogs[0]?.action).toBe("AUTH_LOGIN_SUCCESS");
  });

  it("invalidates previous device session when the same user logs in from another device", async () => {
    // Arrange
    const { loginUseCase, getCookieToken, getSessionVersion } = createDeps("AKTIF");

    // Act: Device A logs in, then Device B logs in
    await loginUseCase.execute(
      { identifier: "ahmad", password: "ValidPassword123" },
      { ipAddress: "10.0.0.1", userAgent: "Device-A" },
    );
    const deviceAToken = getCookieToken();

    await loginUseCase.execute(
      { identifier: "ahmad", password: "ValidPassword123" },
      { ipAddress: "10.0.0.2", userAgent: "Device-B" },
    );
    const deviceBToken = getCookieToken();

    // Assert: Device B receives a higher sessionVersion, superseding Device A
    expect(deviceAToken).toBe("jwt:u-1:v3");
    expect(deviceBToken).toBe("jwt:u-1:v4");
    expect(getSessionVersion()).toBe(4);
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

  it("rejects unverified or inactive account with ForbiddenError and logs AUTH_LOGIN_BLOCKED", async () => {
    // Arrange
    const { loginUseCase, auditLogs } = createDeps("MENUNGGU_VERIFIKASI_EMAIL");

    // Act
    const res = await loginUseCase.execute(
      { identifier: "ahmad", password: "ValidPassword123" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toBeInstanceOf(ForbiddenError);
    expect(auditLogs[0]?.action).toBe("AUTH_LOGIN_BLOCKED");
    expect(auditLogs[0]?.metadata).toMatchObject({ reason: "EMAIL_NOT_VERIFIED" });
  });

  it("rejects unknown user with UnauthorizedError and inactive user with ForbiddenError", async () => {
    // Arrange
    const { loginUseCase, auditLogs } = createDeps("NONAKTIF");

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
    expect(auditLogs[0]?.action).toBe("AUTH_LOGIN_FAILED");
    expect(auditLogs[0]?.metadata).toMatchObject({ reason: "USER_NOT_FOUND" });
    expect(auditLogs[1]?.action).toBe("AUTH_LOGIN_BLOCKED");
    expect(auditLogs[1]?.metadata).toMatchObject({ reason: "ACCOUNT_INACTIVE" });
  });

  it("clears session cookie and increments sessionVersion on logout to invalidate all sessions", async () => {
    // Arrange
    const { loginUseCase, logoutUseCase, getCookieToken, getSessionVersion } = createDeps("AKTIF");
    await loginUseCase.execute(
      { identifier: "ahmad", password: "ValidPassword123" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    expect(getSessionVersion()).toBe(3);

    // Act
    const res = await logoutUseCase.execute(
      {
        userId: "u-1",
        role: "PENGURUS_MASJID",
        mosqueId: "mosque-1",
        sessionVersion: 3,
        name: "Ahmad",
        email: "ahmad@masjid.or.id",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(true);
    expect(getCookieToken()).toBeNull();
    expect(getSessionVersion()).toBe(4);
  });

  it("logs AUTH_LOGOUT_ANONYMOUS when logout is called without an active session", async () => {
    const { logoutUseCase, auditLogs } = createDeps("AKTIF");

    const res = await logoutUseCase.execute(null, {
      ipAddress: "127.0.0.1",
      userAgent: "Vitest",
    });

    expect(res.ok).toBe(true);
    expect(auditLogs[0]?.action).toBe("AUTH_LOGOUT_ANONYMOUS");
    expect(auditLogs[0]?.metadata).toMatchObject({ reason: "NO_ACTIVE_SESSION" });
  });
});
