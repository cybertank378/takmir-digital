import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { TakmirRepositoryPort } from "@/modules/takmirs/domain/interfaces/TakmirRepositoryPort";
import type { TakmirDTO } from "@/modules/takmirs/domain/types/TakmirTypes";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class ToggleTakmirStatusUseCase {
  constructor(
    private readonly takmirRepo: TakmirRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    takmirId: string,
    meta: RequestMetadata,
  ): Promise<Result<TakmirDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const existing = await this.takmirRepo.findById(takmirId);
    if (!existing || existing.deletedAt !== null) {
      return err(new NotFoundError("Data takmir tidak ditemukan."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, existing.mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    const nextActive = !existing.isActive;
    const updated = await this.takmirRepo.updatePositionStatus(
      existing.id,
      existing.mosqueId,
      nextActive,
    );

    if (!updated) {
      return err(new NotFoundError("Posisi jabatan takmir tidak ditemukan."));
    }

    await this.auditLogger.log({
      action: "TAKMIR_STATUS_TOGGLED",
      entityType: "Takmir",
      entityId: existing.id,
      userId: authCheck.value.userId,
      mosqueId: existing.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { isActive: nextActive },
    });

    return ok(updated);
  }
}
