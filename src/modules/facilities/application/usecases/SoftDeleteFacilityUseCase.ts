import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { FacilityRepositoryPort } from "@/modules/facilities/domain/interfaces/FacilityRepositoryPort";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class SoftDeleteFacilityUseCase {
  constructor(
    private readonly facilityRepo: FacilityRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    facilityId: string,
    meta: RequestMetadata,
    now = new Date(),
  ): Promise<Result<{ readonly deleted: true }, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const existing = await this.facilityRepo.findById(facilityId);
    if (!existing || existing.deletedAt !== null) {
      return err(new NotFoundError("Data fasilitas tidak ditemukan."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, existing.mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    await this.facilityRepo.softDelete(existing.id, existing.mosqueId, now);

    await this.auditLogger.log({
      action: "FACILITY_SOFT_DELETED",
      entityType: "MosqueFacility",
      entityId: existing.id,
      userId: authCheck.value.userId,
      mosqueId: existing.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { name: existing.name },
    });

    return ok({ deleted: true });
  }
}
