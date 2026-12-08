import type { PublicDirectoryFilter } from "@/modules/portal/domain/types/PortalTypes";

export function buildPortalDirectoryQuery(
  filter: PublicDirectoryFilter = {},
): PublicDirectoryFilter {
  return {
    search: filter.search?.trim() || undefined,
    districtCode: filter.districtCode?.trim() || undefined,
    type: filter.type,
  };
}


export function buildPublicMosqueProfileQuery(ltmnuCode: string): string {
  return ltmnuCode.trim();
}