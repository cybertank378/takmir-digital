export interface DashboardQueryFilter {
  readonly districtCode?: string;
}

export function buildDashboardQuery(filter: DashboardQueryFilter = {}): DashboardQueryFilter {
  return {
    districtCode: filter.districtCode?.trim() || undefined,
  };
}
