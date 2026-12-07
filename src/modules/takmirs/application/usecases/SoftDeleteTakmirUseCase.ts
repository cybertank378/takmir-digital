import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { TakmirRepositoryPort } from "@/modules/takmirs/domain/interfaces/TakmirRepositoryPort";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class SoftDeleteTakmirUseCase {
  constructor(
    private readonly takmirRepo: TakmirRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    takmirId: string,
    meta: RequestMetadata,
    now = new Date(),
  ): Promise<Result<{ readonly deleted: true }, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const existing = await this.takmirRepo.findById(takmirId);
    if (!existing || existing.deletedAt !== null) {
      return err(new NotFoundError("Data takmir tidak ditemukan."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, existing.mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    await this.takmirRepo.softDelete(existing.id, existing.mosqueId, now);

    await this.auditLogger.log({
      action: "TAKMIR_SOFT_DELETED",
      entityType: "Takmir",
      entityId: existing.id,
      userId: authCheck.value.userId,
      mosqueId: existing.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { fullName: existing.fullName },
    });

    return ok({ deleted: true });
  }
}
