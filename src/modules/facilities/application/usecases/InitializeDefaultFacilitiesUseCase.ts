import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import { DEFAULT_FACILITIES } from "@/modules/facilities/domain/constants/defaultFacilities";
import type { FacilityRepositoryPort } from "@/modules/facilities/domain/interfaces/FacilityRepositoryPort";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class InitializeDefaultFacilitiesUseCase {
  constructor(
    private readonly facilityRepo: FacilityRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    targetMosqueId: string | null | undefined,
    meta: RequestMetadata,
  ): Promise<Result<{ readonly insertedCount: number }, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const mosqueId = targetMosqueId ?? authCheck.value.mosqueId;
    if (!mosqueId) {
      return err(new NotFoundError("Masjid tidak ditemukan untuk akun ini."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    const existingCount = await this.facilityRepo.countActiveByMosque(mosqueId);
    if (existingCount > 0) {
      return ok({ insertedCount: 0 });
    }

    const insertedCount = await this.facilityRepo.seedDefaults(mosqueId, DEFAULT_FACILITIES);

    await this.auditLogger.log({
      action: "FACILITIES_DEFAULTS_INITIALIZED",
      entityType: "MosqueFacility",
      userId: authCheck.value.userId,
      mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { insertedCount },
    });

    return ok({ insertedCount });
  }
}
