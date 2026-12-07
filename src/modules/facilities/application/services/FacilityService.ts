import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { InitializeDefaultFacilitiesUseCase } from "@/modules/facilities/application/usecases/InitializeDefaultFacilitiesUseCase";
import type { ListFacilitiesUseCase } from "@/modules/facilities/application/usecases/ListFacilitiesUseCase";
import type { SoftDeleteFacilityUseCase } from "@/modules/facilities/application/usecases/SoftDeleteFacilityUseCase";
import type { UpsertFacilityUseCase } from "@/modules/facilities/application/usecases/UpsertFacilityUseCase";
import type { FacilityQueryFilter } from "@/modules/facilities/domain/builders/FacilityQueryBuilder";
import type { AuthenticatedActor } from "@/security/Permissions";

export class FacilityService {
  constructor(
    private readonly initializeUseCase: InitializeDefaultFacilitiesUseCase,
    private readonly listUseCase: ListFacilitiesUseCase,
    private readonly upsertUseCase: UpsertFacilityUseCase,
    private readonly softDeleteUseCase: SoftDeleteFacilityUseCase,
  ) {}

  initializeDefaults(actor: AuthenticatedActor | null, mosqueId: string, meta: RequestMetadata) {
    return this.initializeUseCase.execute(actor, mosqueId, meta);
  }

  list(
    actor: AuthenticatedActor | null,
    filter: FacilityQueryFilter & { readonly mosqueId?: string | null },
  ) {
    return this.listUseCase.execute(actor, filter);
  }

  upsert(
    actor: AuthenticatedActor | null,
    input: Parameters<UpsertFacilityUseCase["execute"]>[1],
    meta: RequestMetadata,
  ) {
    return this.upsertUseCase.execute(actor, input, meta);
  }

  softDelete(actor: AuthenticatedActor | null, facilityId: string, meta: RequestMetadata) {
    return this.softDeleteUseCase.execute(actor, facilityId, meta);
  }
}
