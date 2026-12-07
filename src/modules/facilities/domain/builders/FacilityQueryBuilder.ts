export interface FacilityQueryFilter {
  readonly category?: string;
  readonly unit?: string;
  readonly search?: string;
}

export function buildFacilityQuery(filter: FacilityQueryFilter = {}): FacilityQueryFilter {
  return {
    category: filter.category?.trim() || undefined,
    unit: filter.unit?.trim() || undefined,
    search: filter.search?.trim() || undefined,
  };
}
