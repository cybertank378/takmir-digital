import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, ForbiddenError, UnauthorizedError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { SessionManagerPort } from "@/modules/auth/domain/interfaces/AuthPorts";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type { PublicUserDTO } from "@/modules/users/domain/types/UserTypes";
import type { AuditLoggerPort } from "@/security/auditLogger";

export interface LoginInput {
  readonly identifier: string;
  readonly password: string;
}

export class LoginUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly sessionManager: SessionManagerPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    input: LoginInput,
    meta: RequestMetadata,
  ): Promise<Result<PublicUserDTO, DomainError>> {
    const identifier = input.identifier
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .trim()
      .toLowerCase();
    const user = await this.userRepo.findByEmailOrUsername(identifier);

    if (!user) {
      await this.auditLogger.log({
        action: "AUTH_LOGIN_FAILED",
        entityType: "User",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "USER_NOT_FOUND" },
      });
      return err(new UnauthorizedError("Username/email atau password salah"));
    }

    const passwordValid = await this.passwordHasher.verify(user.passwordHash, input.password);

    if (!passwordValid) {
      await this.auditLogger.log({
        action: "AUTH_LOGIN_FAILED",
        entityType: "User",
        entityId: user.id,
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "INVALID_PASSWORD" },
      });
      return err(new UnauthorizedError("Username/email atau password salah"));
    }

    if (user.status === "MENUNGGU_VERIFIKASI_EMAIL") {
      await this.auditLogger.log({
        action: "AUTH_LOGIN_BLOCKED",
        entityType: "User",
        entityId: user.id,
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "EMAIL_NOT_VERIFIED", status: user.status },
      });
      return err(
        new ForbiddenError(
          "Akun belum terverifikasi. Silakan verifikasi email dengan kode OTP 6 digit terlebih dahulu.",
        ),
      );
    }

    if (!user.isActive()) {
      await this.auditLogger.log({
        action: "AUTH_LOGIN_BLOCKED",
        entityType: "User",
        entityId: user.id,
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "ACCOUNT_INACTIVE", status: user.status },
      });
      return err(
        new ForbiddenError("Akun Anda saat ini tidak aktif. Hubungi Admin LTMNU Kota Tangerang."),
      );
    }

    const nextSessionVersion = await this.userRepo.rotateSessionOnLogin(user.id, new Date());

    const token = await this.sessionManager.signSession({
      userId: user.id,
      role: user.role,
      mosqueId: user.mosqueId,
      districtCode: user.districtCode,
      sessionVersion: nextSessionVersion,
    });

    await this.sessionManager.setSessionCookie(token);

    await this.auditLogger.log({
      action: "AUTH_LOGIN_SUCCESS",
      entityType: "User",
      entityId: user.id,
      userId: user.id,
      mosqueId: user.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        role: user.role,
        districtCode: user.districtCode,
        sessionVersion: nextSessionVersion,
      },
    });

    return ok(user.toPublicDTO());
  }
}
