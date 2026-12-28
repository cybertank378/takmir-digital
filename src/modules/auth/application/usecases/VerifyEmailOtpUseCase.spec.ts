import { describe, expect, it } from "vitest";
import { VerifyEmailOtpUseCase } from "@/modules/auth/application/usecases/VerifyEmailOtpUseCase";
import { AuthTokenEntity } from "@/modules/auth/domain/entities/AuthTokenEntity";
import type {
  AuthTokenRepositoryPort,
  OtpGeneratorPort,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import { UserEntity } from "@/modules/users/domain/entities/UserEntity";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type { AuditLoggerPort } from "@/security/auditLogger";

describe("VerifyEmailOtpUseCase", () => {
  const setup = () => {
    const now = new Date("2026-12-06T10:05:00Z");
    let user = UserEntity.reconstitute("u-1", {
      name: "Ahmad",
      email: "ahmad@masjid.or.id",
      username: "ahmad",
      phone: "081234567890",
      passwordHash: "$argon2id$hash",
      role: "PENGURUS_MASJID",
      status: "MENUNGGU_VERIFIKASI_EMAIL",
      sessionVersion: 1,
      mosqueId: "mosque-1",
      mosqueName: "Masjid Al-Ittihad",
      emailVerifiedAt: null,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    });

    let activeToken: AuthTokenEntity | null = AuthTokenEntity.reconstitute("tok-1", {
      userId: "u-1",
      type: "EMAIL_VERIFICATION",
      tokenHash: "sha256:123456",
      expiresAt: new Date("2026-12-06T10:15:00Z"),
      attempts: 0,
      lockUntil: null,
      consumedAt: null,
      createdAt: new Date("2026-12-06T10:00:00Z"),
    });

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
      async create(input) {
        return UserEntity.reconstitute("u-1", {
          ...input,
          sessionVersion: 1,
          mosqueName: null,
          lastLoginAt: null,
          createdAt: now,
          updatedAt: now,
        });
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
        activeToken = AuthTokenEntity.reconstitute("tok-1", {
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
      async invalidateExisting() {},
    };

    const otpGenerator: OtpGeneratorPort = {
      generateSixDigitOtp: () => "123456",
      hashOtp: (otp) => `sha256:${otp}`,
      verifyOtpHash: (otp, expected) => `sha256:${otp}` === expected,
    };

    const auditLogger: AuditLoggerPort = { async log() {} };

    return {
      now,
      getUser: () => user,
      getToken: () => activeToken,
      useCase: new VerifyEmailOtpUseCase(userRepo, tokenRepo, otpGenerator, auditLogger),
    };
  };

  it("activates user account and consumes token on valid OTP", async () => {
    // Arrange
    const { useCase, getUser, getToken, now } = setup();

    // Act
    const res = await useCase.execute(
      { email: "ahmad@masjid.or.id", otp: "123456" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );

    // Assert
    expect(res.ok).toBe(true);
    expect(getUser().status).toBe("AKTIF");
    expect(getToken()?.isConsumed()).toBe(true);
  });

  it("rejects expired OTP", async () => {
    // Arrange
    const { useCase } = setup();
    const expiredTime = new Date("2026-12-06T10:20:00Z");

    // Act
    const res = await useCase.execute(
      { email: "ahmad@masjid.or.id", otp: "123456" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      expiredTime,
    );

    // Assert
    expect(res.ok).toBe(false);
  });

  it("locks verification for 15 minutes after 5 failed attempts", async () => {
    // Arrange
    const { useCase, now } = setup();

    // Act
    for (let i = 0; i < 5; i += 1) {
      await useCase.execute(
        { email: "ahmad@masjid.or.id", otp: "000000" },
        { ipAddress: "127.0.0.1", userAgent: "Vitest" },
        now,
      );
    }

    const attemptWhileLocked = await useCase.execute(
      { email: "ahmad@masjid.or.id", otp: "123456" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      new Date("2026-12-06T10:10:00Z"),
    );

    // Assert
    expect(attemptWhileLocked.ok).toBe(false);
    if (!attemptWhileLocked.ok) {
      expect(attemptWhileLocked.error.message).toContain("dikunci");
    }
  });

  it("returns NotFoundError for unknown email and succeeds if user is already AKTIF", async () => {
    // Arrange
    const { useCase, now } = setup();

    // Act
    const unknownRes = await useCase.execute(
      { email: "unknown@masjid.or.id", otp: "123456" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );
    await useCase.execute(
      { email: "ahmad@masjid.or.id", otp: "123456" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );
    const alreadyActiveRes = await useCase.execute(
      { email: "ahmad@masjid.or.id", otp: "123456" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      now,
    );

    // Assert
    expect(unknownRes.ok).toBe(false);
    expect(alreadyActiveRes.ok).toBe(true);
  });
});
