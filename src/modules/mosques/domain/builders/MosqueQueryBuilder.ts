import type { AdminMosqueListFilters } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";

export function buildMosqueAdminQuery(
  filters: AdminMosqueListFilters = {},
): AdminMosqueListFilters {
  return {
    search: filters.search?.trim() || undefined,
    districtCode: filters.districtCode?.trim() || undefined,
    verificationStatus: filters.verificationStatus,
    publicationStatus: filters.publicationStatus,
  };
}
