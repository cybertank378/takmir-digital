import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import { MosqueFacilityEntity } from "@/modules/facilities/domain/entities/MosqueFacilityEntity";
import type { FacilityRepositoryPort } from "@/modules/facilities/domain/interfaces/FacilityRepositoryPort";
import type {
  FacilityDTO,
  UpsertFacilityInput,
} from "@/modules/facilities/domain/types/FacilityTypes";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class UpsertFacilityUseCase {
  constructor(
    private readonly facilityRepo: FacilityRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: UpsertFacilityInput,
    meta: RequestMetadata,
  ): Promise<Result<FacilityDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const ownershipCheck = assertMosqueOwnership(authCheck.value, input.mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    if (input.id) {
      const existing = await this.facilityRepo.findById(input.id);
      if (!existing || existing.deletedAt !== null) {
        return err(new NotFoundError("Fasilitas tidak ditemukan."));
      }
      const existingOwnership = assertMosqueOwnership(authCheck.value, existing.mosqueId);
      if (!existingOwnership.ok) return err(existingOwnership.error);
    }

    const validated = MosqueFacilityEntity.validateInput(input);
    if (!validated.ok) return err(validated.error);

    const saved = await this.facilityRepo.upsert(validated.value);

    await this.auditLogger.log({
      action: input.id ? "FACILITY_UPDATED" : "FACILITY_CREATED",
      entityType: "MosqueFacility",
      entityId: saved.id,
      userId: authCheck.value.userId,
      mosqueId: saved.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { name: saved.name, qty: saved.qty },
    });

    return ok(saved);
  }
}
