import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { SessionManagerPort } from "@/modules/auth/domain/interfaces/AuthPorts";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type { DomainUserRole, PublicUserDTO } from "@/modules/users/domain/types/UserTypes";
import type { AuditLoggerPort } from "@/security/auditLogger";

const DEV_USERNAMES: Readonly<Record<DomainUserRole, string>> = {
  [UserRole.SUPER_ADMIN]: "superadmin_dev",
  [UserRole.ADMIN_LTMNU]: "admin_ltmnu_dev",
  [UserRole.PENGURUS_MASJID]: "masjidalfattah",
};

export class DevQuickLoginUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly sessionManager: SessionManagerPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    role: DomainUserRole,
    meta: RequestMetadata,
  ): Promise<Result<PublicUserDTO, DomainError>> {
    if (process.env.NODE_ENV !== "development") {
      return err(new NotFoundError("Endpoint tidak tersedia."));
    }

    const username = DEV_USERNAMES[role];
    const user = await this.userRepo.findByUsername(username);
    if (!user) {
      await this.auditLogger.log({
        action: "AUTH_DEV_QUICK_LOGIN_FAILED",
        entityType: "User",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { role, username, reason: "DEV_USER_NOT_SEEDED" },
      });
      return err(
        new NotFoundError(
          `Akun pengujian "${username}" belum di-seed. Jalankan npm run db:seed:dev terlebih dahulu.`,
        ),
      );
    }

    if (!user.isActive()) {
      await this.auditLogger.log({
        action: "AUTH_DEV_QUICK_LOGIN_FAILED",
        entityType: "User",
        entityId: user.id,
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { role, username, reason: "ACCOUNT_INACTIVE", status: user.status },
      });
      return err(new ForbiddenError("Akun pengujian saat ini tidak aktif."));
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
      action: "AUTH_DEV_QUICK_LOGIN",
      entityType: "User",
      entityId: user.id,
      userId: user.id,
      mosqueId: user.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { role: user.role },
    });

    return ok(user.toPublicDTO());
  }
}
