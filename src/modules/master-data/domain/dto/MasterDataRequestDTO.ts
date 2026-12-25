import type {
  ActivitySectionCode,
  MasterDataStatusFilter,
  RegionType,
} from "@/modules/master-data/domain/types/MasterDataTypes";

export interface ListMasterDataQueryDTO {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly status?: MasterDataStatusFilter;
  readonly regionType?: RegionType;
  readonly districtCode?: string;
  readonly category?: string;
  readonly sectionCode?: ActivitySectionCode;
  readonly referenceType?: string;
}

export interface CreateRegionInputDTO {
  readonly regionType: RegionType;
  readonly code: string;
  readonly name: string;
  readonly districtCode?: string;
  readonly isActive?: boolean;
}

export interface UpdateRegionInputDTO {
  readonly regionType?: RegionType;
  readonly name?: string;
  readonly districtCode?: string;
  readonly isActive?: boolean;
}

export interface CreateFacilityMasterInputDTO {
  readonly code: string;
  readonly category: string;
  readonly name: string;
  readonly defaultUnit: string;
  readonly sortOrder?: number;
  readonly isActive?: boolean;
}

export interface UpdateFacilityMasterInputDTO {
  readonly code?: string;
  readonly category?: string;
  readonly name?: string;
  readonly defaultUnit?: string;
  readonly sortOrder?: number;
  readonly isActive?: boolean;
}

export interface CreateActivityIndicatorInputDTO {
  readonly sectionCode: ActivitySectionCode;
  readonly sectionTitle: string;
  readonly questionCode: string;
  readonly label: string;
  readonly sortOrder?: number;
  readonly isActive?: boolean;
}

export interface UpdateActivityIndicatorInputDTO {
  readonly sectionCode?: ActivitySectionCode;
  readonly sectionTitle?: string;
  readonly questionCode?: string;
  readonly label?: string;
  readonly sortOrder?: number;
  readonly isActive?: boolean;
}

export interface CreateReferenceItemInputDTO {
  readonly type: string;
  readonly code: string;
  readonly label: string;
  readonly sortOrder?: number;
  readonly isActive?: boolean;
  readonly metadata?: Record<string, unknown> | null;
}

export interface UpdateReferenceItemInputDTO {
  readonly type?: string;
  readonly code?: string;
  readonly label?: string;
  readonly sortOrder?: number;
  readonly isActive?: boolean;
  readonly metadata?: Record<string, unknown> | null;
}

export interface CreateMasterDataInputMap {
  readonly regions: CreateRegionInputDTO;
  readonly "facility-masters": CreateFacilityMasterInputDTO;
  readonly "activity-indicators": CreateActivityIndicatorInputDTO;
  readonly references: CreateReferenceItemInputDTO;
}

export interface UpdateMasterDataInputMap {
  readonly regions: UpdateRegionInputDTO;
  readonly "facility-masters": UpdateFacilityMasterInputDTO;
  readonly "activity-indicators": UpdateActivityIndicatorInputDTO;
  readonly references: UpdateReferenceItemInputDTO;
}
