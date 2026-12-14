import { describe, expect, it } from "vitest";
import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { ConflictError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { AccountStatus, NotificationCategory, UserRole } from "@/libs/enums";
import { RegisterPengurusUseCase } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type {
  EmailMessage,
  EmailSenderPort,
  OtpGeneratorPort,
  RegionLookupPort,
  RegistrationTransactionPort,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import type {
  WorkflowNotificationPort,
  WorkflowTransitionPayload,
} from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import { UserEntity } from "@/modules/users/domain/entities/UserEntity";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type { AuditLogEntry, AuditLoggerPort } from "@/security/auditLogger";

describe("RegisterPengurusUseCase", () => {
  const createDeps = () => {
    const users = new Map<string, UserEntity>();
    const sentEmails: EmailMessage[] = [];
    const auditLogs: AuditLogEntry[] = [];
    const submissionNotifications: WorkflowTransitionPayload[] = [];

    const userRepo: UserRepositoryPort = {
      async findById(id) {
        return users.get(id) ?? null;
      },
      async findByEmail(email) {
        for (const u of users.values()) {
          if (u.email === email) return u;
        }
        return null;
      },
      async findByUsername(username) {
        for (const u of users.values()) {
          if (u.username === username) return u;
        }
        return null;
      },
      async findByEmailOrUsername(identifier) {
        return (
          (await this.findByEmail(identifier)) ??
          (await this.findByUsername(identifier))
        );
      },
      async findMany() {
        return [];
      },
      async getDashboardStats() {
        return {
          totalAccounts: users.size,
          superAdminCount: 0,
          adminLtmnuCount: 0,
          pengurusMasjidCount: users.size,
        };
      },
      async create(input) {
        const now = new Date();
        const entity = UserEntity.reconstitute("user-1", {
          ...input,
          sessionVersion: 1,
          mosqueName: "Masjid Al-Ittihad",
          lastLoginAt: null,
          createdAt: now,
          updatedAt: now,
        });
        users.set(entity.id, entity);
        return entity;
      },
      async update(u) {
        users.set(u.id, u);
        return u;
      },
      async delete(id) {
        users.delete(id);
      },
      async updateLastLogin() {},
      async rotateSessionOnLogin() {
        return 2;
      },
      async incrementSessionVersion() {
        return 2;
      },
      async mosqueExists() {
        return true;
      },
    };

    const regionLookup: RegionLookupPort = {
      async existsDistrictAndSubDistrict(d, sd) {
        return d === "367101" && sd === "3671011001";
      },
    };

    const passwordHasher: PasswordHasherPort = {
      async hash(plain) {
        return `$argon2id$${plain}`;
      },
      async verify(h, p) {
        return h === `$argon2id$${p}`;
      },
    };

    const otpGenerator: OtpGeneratorPort = {
      generateSixDigitOtp() {
        return "654321";
      },
      hashOtp(otp) {
        return `sha256:${otp}`;
      },
      verifyOtpHash(otp, expected) {
        return `sha256:${otp}` === expected;
      },
    };

    const registrationTx: RegistrationTransactionPort = {
      async execute(input) {
        const now = new Date();
        const user = UserEntity.reconstitute("user-1", {
          name: input.user.name,
          email: input.user.email,
          username: input.user.username,
          phone: input.user.phone,
          passwordHash: input.user.passwordHash,
          role: "PENGURUS_MASJID",
          status: "MENUNGGU_VERIFIKASI_EMAIL",
          sessionVersion: 1,
          mosqueId: "mosque-1",
          mosqueName: input.mosque.name,
          emailVerifiedAt: null,
          lastLoginAt: null,
          createdAt: now,
          updatedAt: now,
        });
        users.set(user.id, user);
        return {
          user,
          mosqueId: "mosque-1",
          ltmnuCode: "LTMNU-367101-0001",
        };
      },
    };

    const emailSender: EmailSenderPort = {
      async send(msg) {
        sentEmails.push(msg);
      },
    };

    const auditLogger: AuditLoggerPort = {
      async log(entry) {
        auditLogs.push(entry);
      },
    };

    const workflowNotifier: WorkflowNotificationPort = {
      async notifySubmission(payload) {
        submissionNotifications.push(payload);
      },
      async notifyApproval() { },
      async notifyRejection() { },
    };

    return {
      users,
      sentEmails,
      auditLogs,
      submissionNotifications,
      useCase: new RegisterPengurusUseCase(
        userRepo,
        regionLookup,
        passwordHasher,
        otpGenerator,
        registrationTx,
        emailSender,
        auditLogger,
        workflowNotifier,
      ),
    };
  };

  const validInput = {
    managerName: "H. Ahmad Fauzi",
    email: "ahmad@masjid.or.id",
    phone: "081234567890",
    username: "ahmad_fauzi",
    password: "StrongPassword#2026",
    worshipPlaceType: "MASJID" as const,
    mosqueName: "Masjid Al-Ittihad",
    districtCode: "367101",
    subDistrictCode: "3671011001",
    fullAddress: "Jl. Kisamaun No. 1 Kota Tangerang",
  };

  it("rejects password shorter than 12 characters", async () => {
    // Arrange
    const { useCase } = createDeps();

    // Act
    const res = await useCase.execute(
      { ...validInput, password: "short" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toBeInstanceOf(ValidationError);
    }
  });

  it("rejects invalid district or sub-district pair", async () => {
    // Arrange
    const { useCase } = createDeps();

    // Act
    const res = await useCase.execute(
      { ...validInput, subDistrictCode: "999999" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toBeInstanceOf(ValidationError);
      if (res.error instanceof ValidationError) {
        expect(res.error.fieldErrors.subDistrictCode).toBeDefined();
      }
    }
  });

  it("rejects duplicate email or username", async () => {
    // Arrange
    const { useCase } = createDeps();
    await useCase.execute(validInput, {
      ipAddress: "127.0.0.1",
      userAgent: "Vitest",
    });

    // Act
    const dupEmail = await useCase.execute(
      { ...validInput, username: "other_user" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    const dupUsername = await useCase.execute(
      { ...validInput, email: "other@masjid.or.id" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(dupEmail.ok).toBe(false);
    if (!dupEmail.ok) expect(dupEmail.error).toBeInstanceOf(ConflictError);
    expect(dupUsername.ok).toBe(false);
    if (!dupUsername.ok) expect(dupUsername.error).toBeInstanceOf(ConflictError);
  });

  it("registers mosque and manager atomically, sends 6-digit OTP email, logs audit, and dispatches notification", async () => {
    // Arrange
    const { useCase, sentEmails, auditLogs, submissionNotifications } =
      createDeps();

    // Act
    const res = await useCase.execute(validInput, {
      ipAddress: "127.0.0.1",
      userAgent: "Vitest",
    });

    // Assert
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.ltmnuCode).toBe("LTMNU-367101-0001");
      expect(res.value.email).toBe("ahmad@masjid.or.id");
    }
    expect(sentEmails).toHaveLength(1);
    expect(sentEmails[0]?.text).toContain("654321");
    expect(auditLogs).toHaveLength(1);
    expect(submissionNotifications).toEqual([
      {
        actor: {
          userId: "user-1",
          role: UserRole.PENGURUS_MASJID,
        },
        category: NotificationCategory.ACCOUNT,
        mosqueId: "mosque-1",
        mosqueName: "Masjid Al-Ittihad",
        ltmnuCode: "LTMNU-367101-0001",
        accountStatus: AccountStatus.MENUNGGU_VERIFIKASI_EMAIL,
        notes:
          "Pendaftaran pengurus baru (H. Ahmad Fauzi) untuk Masjid Al-Ittihad.",
      },
    ]);
  });
});