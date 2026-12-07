import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { FacilityRepositoryPort } from "@/modules/facilities/domain/interfaces/FacilityRepositoryPort";
import type {
  FacilityFilters,
  FacilityListResponseDTO,
} from "@/modules/facilities/domain/types/FacilityTypes";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class ListFacilitiesUseCase {
  constructor(private readonly facilityRepo: FacilityRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    filters: FacilityFilters,
    targetMosqueId?: string | null,
  ): Promise<Result<FacilityListResponseDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const mosqueId = targetMosqueId ?? authCheck.value.mosqueId;
    if (!mosqueId) {
      return err(new NotFoundError("Masjid tidak ditemukan untuk akun ini."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    const allActive = await this.facilityRepo.listActiveByMosque(mosqueId);
    const totalTypes = allActive.length;
    const availableCount = allActive.filter((item) => item.qty > 0).length;

    const search = filters.search?.trim().toLowerCase() ?? "";
    const filtered = allActive.filter((item) => {
      if (filters.category && item.category !== filters.category) return false;
      if (filters.unit && item.unit !== filters.unit) return false;
      if (search && !item.name.toLowerCase().includes(search)) return false;
      return true;
    });

    return ok({
      summary: { totalTypes, availableCount },
      items: filtered,
    });
  }
}
