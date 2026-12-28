import { ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { SessionManagerPort } from "@/modules/auth/domain/interfaces/AuthPorts";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

export class LogoutUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly sessionManager: SessionManagerPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    meta: RequestMetadata,
  ): Promise<Result<{ readonly loggedOut: true }, DomainError>> {
    if (actor) {
      await this.userRepo.incrementSessionVersion(actor.userId);
    }

    await this.sessionManager.clearSessionCookie();

    if (actor) {
      await this.auditLogger.log({
        action: "AUTH_LOGOUT",
        entityType: "User",
        entityId: actor.userId,
        userId: actor.userId,
        mosqueId: actor.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: {
          role: actor.role,
          districtCode: actor.districtCode ?? null,
        },
      });
    } else {
      await this.auditLogger.log({
        action: "AUTH_LOGOUT_ANONYMOUS",
        entityType: "Session",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: {
          reason: "NO_ACTIVE_SESSION",
        },
      });
    }

    return ok({ loggedOut: true });
  }
}
