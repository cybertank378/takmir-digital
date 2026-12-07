export interface ListFacilitiesRequestDTO {
  readonly mosqueId?: string;
  readonly category?: string;
  readonly unit?: string;
  readonly search?: string;
}

export interface UpsertFacilityRequestDTO {
  readonly id?: string;
  readonly mosqueId: string;
  readonly category: string;
  readonly name: string;
  readonly unit: string;
  readonly qty: number;
  readonly condition: string | null;
  readonly notes: string | null;
}
