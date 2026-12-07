import { describe, expect, it } from "vitest";
import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { RequestPasswordResetUseCase } from "@/modules/auth/application/usecases/RequestPasswordResetUseCase";
import { ResetPasswordUseCase } from "@/modules/auth/application/usecases/ResetPasswordUseCase";
import { AuthTokenEntity } from "@/modules/auth/domain/entities/AuthTokenEntity";
import type {
  AuthTokenRepositoryPort,
  EmailMessage,
  EmailSenderPort,
  OtpGeneratorPort,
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
      async findByEmailOrUsername() {
        return null;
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
      async updateLastLogin() {},
      async mosqueExists() {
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

    const auditLogger: AuditLoggerPort = { async log() {} };

    return {
      now,
      sentEmails,
      getUser: () => user,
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
});
