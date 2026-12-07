import type { DomainBrandingRequestStatus } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";

export interface BrandingRequestQueryFilter {
  readonly mosqueId?: string;
  readonly status?: DomainBrandingRequestStatus;
}

export function buildBrandingRequestQuery(
  filter: BrandingRequestQueryFilter = {},
): BrandingRequestQueryFilter {
  return {
    mosqueId: filter.mosqueId?.trim() || undefined,
    status: filter.status,
  };
}
