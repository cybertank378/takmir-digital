import { describe, expect, it } from "vitest";
import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { ChangePasswordUseCase } from "@/modules/auth/application/usecases/ChangePasswordUseCase";
import { LoginUseCase } from "@/modules/auth/application/usecases/LoginUseCase";
import { RequestPasswordResetUseCase } from "@/modules/auth/application/usecases/RequestPasswordResetUseCase";
import { ResetPasswordUseCase } from "@/modules/auth/application/usecases/ResetPasswordUseCase";
import { AuthTokenEntity } from "@/modules/auth/domain/entities/AuthTokenEntity";
import type {
  AuthTokenRepositoryPort,
  EmailMessage,
  EmailSenderPort,
  OtpGeneratorPort,
  SessionManagerPort,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import { UserEntity } from "@/modules/users/domain/entities/UserEntity";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type { AuditLoggerPort } from "@/security/auditLogger";

describe("RequestPasswordResetUseCase & ResetPasswordUseCase", () => {
  const setup = () => {
    const now = new Date("2026-12-06T10:00:00Z");
    let user = UserEntity.reconstitute("u-1", {
      name: "Ahmad",
      email: "ahmad@masjid.or.id",
      username: "ahmad",
      phone: "081234567890",
      passwordHash: "$argon2id$OldPassword123",
      role: "PENGURUS_MASJID",
      status: "AKTIF",
      sessionVersion: 1,
      mosqueId: "mosque-1",
      mosqueName: "Masjid Al-Ittihad",
      emailVerifiedAt: now,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    });

    let activeToken: AuthTokenEntity | null = null;
    const sentEmails: EmailMessage[] = [];

    const userRepo: UserRepositoryPort = {
      async findById() {
        return user;
      },
      async findByEmail(email) {
        return email === user.email ? user : null;
      },
      async findByUsername() {
        return null;
      },
      async findByEmailOrUsername(identifier) {
        const normalized = identifier.trim().toLowerCase();
        return normalized === user.email || normalized === user.username ? user : null;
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
      async update(nextUser) {
        user = nextUser;
        return user;
      },
      async delete() {},
      async updateLastLogin() {},
      async rotateSessionOnLogin() {
        return user.sessionVersion + 1;
      },
      async incrementSessionVersion() {
        return user.sessionVersion + 1;
      },
      async mosqueExists() {
        return true;
      },
      async districtExists() {
        return true;
      },
    };

    const tokenRepo: AuthTokenRepositoryPort = {
      async findLatestActiveByUserAndType() {
        return activeToken && !activeToken.isConsumed() ? activeToken : null;
      },
      async create(input) {
        activeToken = AuthTokenEntity.reconstitute("tok-reset-1", {
          ...input,
          attempts: 0,
          lockUntil: null,
          consumedAt: null,
          createdAt: now,
        });
        return activeToken;
      },
      async update(nextToken) {
        activeToken = nextToken;
        return nextToken;
      },
      async invalidateExisting() {
        activeToken = null;
      },
    };

    const otpGenerator: OtpGeneratorPort = {
      generateSixDigitOtp: () => "778899",
      hashOtp: (otp) => `sha256:${otp}`,
      verifyOtpHash: (otp, expected) => `sha256:${otp}` === expected,
    };

    const passwordHasher: PasswordHasherPort = {
      hash: async (p) => `$argon2id$${p}`,
      verify: async (h, p) => h === `$argon2id$${p}`,
    };

    const emailSender: EmailSenderPort = {
      async send(msg) {
        sentEmails.push(msg);
      },
    };

    const auditLogs: Array<{ action: string; metadata?: Record<string, unknown> }> = [];
    const auditLogger: AuditLoggerPort = {
      async log(entry) {
        auditLogs.push({ action: entry.action, metadata: entry.metadata });
      },
    };
    let latestSignedSessionVersion = 0;
    const sessionManager: SessionManagerPort = {
      signSession: async (payload) => {
        latestSignedSessionVersion = payload.sessionVersion;
        return `jwt-v${payload.sessionVersion}`;
      },
      verifySession: async () => null,
      setSessionCookie: async () => {},
      clearSessionCookie: async () => {},
    };

    return {
      now,
      sentEmails,
      auditLogs,
      getUser: () => user,
      getLatestSessionVersion: () => latestSignedSessionVersion,
      requestUseCase: new RequestPasswordResetUseCase(
        userRepo,
        tokenRepo,
        otpGenerator,
        emailSender,
        auditLogger,
      ),
      resetUseCase: new ResetPasswordUseCase(
        userRepo,
        tokenRepo,
        otpGenerator,
        passwordHasher,
        auditLogger,
      ),
      changeUseCase: new ChangePasswordUseCase(
        userRepo,
        passwordHasher,
        sessionManager,
        auditLogger,
      ),
      loginUseCase: new LoginUseCase(userRepo, passwordHasher, sessionManager, auditLogger),
    };
  };

  it("returns identical generic message for registered and unregistered emails (anti-enumeration)", async () => {
    // Arrange
    const { requestUseCase, sentEmails, now } = setup();

    // Act
    const knownRes = await requestUseCase.execute(
      "ahmad@masjid.or.id",
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );
    const unknownRes = await requestUseCase.execute(
      "tidakada@masjid.or.id",
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );

    // Assert
    expect(knownRes).toEqual(unknownRes);
    expect(sentEmails).toHaveLength(1);
    expect(sentEmails[0]?.text).toContain("778899");
  });

  it("updates password hash and increments sessionVersion on valid reset OTP", async () => {
    // Arrange
    const { requestUseCase, resetUseCase, getUser, now } = setup();
    await requestUseCase.execute(
      "ahmad@masjid.or.id",
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );

    // Act
    const resetRes = await resetUseCase.execute(
      {
        email: "ahmad@masjid.or.id",
        otp: "778899",
        newPassword: "NewStrongPassword#2026",
        confirmPassword: "NewStrongPassword#2026",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      new Date("2026-12-06T10:05:00Z"),
    );

    // Assert
    expect(resetRes.ok).toBe(true);
    expect(getUser().passwordHash).toBe("$argon2id$NewStrongPassword#2026");
    expect(getUser().sessionVersion).toBe(2);
  });

  it("rejects mismatched confirmPassword, expired OTP, and locks after 5 wrong OTP attempts", async () => {
    // Arrange
    const { requestUseCase, resetUseCase, now } = setup();
    const mismatch = await resetUseCase.execute(
      {
        email: "ahmad@masjid.or.id",
        otp: "778899",
        newPassword: "NewStrongPassword#2026",
        confirmPassword: "DifferentPassword#2026",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );
    expect(mismatch.ok).toBe(false);

    await requestUseCase.execute(
      "ahmad@masjid.or.id",
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );

    // Act — 5 wrong attempts
    for (let i = 0; i < 5; i += 1) {
      await resetUseCase.execute(
        {
          email: "ahmad@masjid.or.id",
          otp: "000000",
          newPassword: "NewStrongPassword#2026",
          confirmPassword: "NewStrongPassword#2026",
        },
        { ipAddress: "127.0.0.1", userAgent: "Vitest" },
        new Date("2026-12-06T10:02:00Z"),
      );
    }

    const lockedRes = await resetUseCase.execute(
      {
        email: "ahmad@masjid.or.id",
        otp: "778899",
        newPassword: "NewStrongPassword#2026",
        confirmPassword: "NewStrongPassword#2026",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      new Date("2026-12-06T10:05:00Z"),
    );

    // Assert
    expect(lockedRes.ok).toBe(false);
    if (!lockedRes.ok) {
      expect(lockedRes.error.message).toContain("dikunci");
    }
  });

  it("rejects unknown email and expired reset OTP", async () => {
    // Arrange
    const { requestUseCase, resetUseCase, now } = setup();
    const unknownRes = await resetUseCase.execute(
      {
        email: "nobody@masjid.or.id",
        otp: "778899",
        newPassword: "NewStrongPassword#2026",
        confirmPassword: "NewStrongPassword#2026",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );
    expect(unknownRes.ok).toBe(false);

    await requestUseCase.execute(
      "ahmad@masjid.or.id",
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );

    // Act
    const expiredRes = await resetUseCase.execute(
      {
        email: "ahmad@masjid.or.id",
        otp: "778899",
        newPassword: "NewStrongPassword#2026",
        confirmPassword: "NewStrongPassword#2026",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      new Date("2026-12-06T10:20:00Z"),
    );

    // Assert
    expect(expiredRes.ok).toBe(false);
  });

  it("allows login with the new password after OTP reset and rejects the old password", async () => {
    const { requestUseCase, resetUseCase, loginUseCase, now } = setup();
    const meta = { ipAddress: "127.0.0.1", userAgent: "Vitest" };

    await requestUseCase.execute("ahmad@masjid.or.id", meta, now);
    const resetRes = await resetUseCase.execute(
      {
        email: "ahmad@masjid.or.id",
        otp: "778899",
        newPassword: "ResetPassword#2026!",
        confirmPassword: "ResetPassword#2026!",
      },
      meta,
      now,
    );
    expect(resetRes.ok).toBe(true);

    const oldLogin = await loginUseCase.execute(
      { identifier: "ahmad@masjid.or.id", password: "OldPassword123" },
      meta,
    );
    expect(oldLogin.ok).toBe(false);

    const newLogin = await loginUseCase.execute(
      { identifier: "ahmad@masjid.or.id", password: "ResetPassword#2026!" },
      meta,
    );
    expect(newLogin.ok).toBe(true);
  });

  it("verifies ChangePasswordUseCase checks current password, rotates sessionVersion, logs audit events, and allows re-login", async () => {
    const { changeUseCase, loginUseCase, auditLogs, getUser, getLatestSessionVersion, now } =
      setup();
    const meta = { ipAddress: "127.0.0.1", userAgent: "Vitest" };
    const actor = {
      userId: "u-1",
      role: "PENGURUS_MASJID" as const,
      mosqueId: "mosque-1",
      sessionVersion: 1,
      name: "Ahmad",
      email: "ahmad@masjid.or.id",
    };

    const wrongCurrent = await changeUseCase.execute(
      actor,
      {
        currentPassword: "WrongPassword123",
        newPassword: "ChangedPass#2026!",
        confirmPassword: "ChangedPass#2026!",
      },
      meta,
      now,
    );
    expect(wrongCurrent.ok).toBe(false);
    expect(auditLogs.at(-1)?.action).toBe("AUTH_CHANGE_PASSWORD_FAILED");
    expect(auditLogs.at(-1)?.metadata).toMatchObject({ reason: "INVALID_CURRENT_PASSWORD" });

    const changed = await changeUseCase.execute(
      actor,
      {
        currentPassword: "OldPassword123",
        newPassword: "ChangedPass#2026!",
        confirmPassword: "ChangedPass#2026!",
      },
      meta,
      now,
    );
    expect(changed.ok).toBe(true);
    expect(getUser().sessionVersion).toBe(2);
    expect(getLatestSessionVersion()).toBe(2);
    expect(auditLogs.at(-1)?.action).toBe("AUTH_CHANGE_PASSWORD_SUCCESS");
    expect(auditLogs.at(-1)?.metadata).toMatchObject({
      role: "PENGURUS_MASJID",
      sessionVersion: 2,
    });

    const loginNew = await loginUseCase.execute(
      { identifier: "ahmad", password: "ChangedPass#2026!" },
      meta,
    );
    expect(loginNew.ok).toBe(true);
  });
});
