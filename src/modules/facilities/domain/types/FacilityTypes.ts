export interface FacilityDTO {
  readonly id: string;
  readonly mosqueId: string;
  readonly category: string;
  readonly name: string;
  readonly unit: string;
  readonly qty: number;
  readonly condition: string | null;
  readonly notes: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface FacilityFilters {
  readonly category?: string;
  readonly unit?: string;
  readonly search?: string;
}

export interface FacilitySummaryDTO {
  readonly totalTypes: number;
  readonly availableCount: number;
}

export interface FacilityListResponseDTO {
  readonly summary: FacilitySummaryDTO;
  readonly items: readonly FacilityDTO[];
}

export interface UpsertFacilityInput {
  readonly id?: string;
  readonly mosqueId: string;
  readonly category: string;
  readonly name: string;
  readonly unit: string;
  readonly qty: number;
  readonly condition?: string | null;
  readonly notes?: string | null;
}
