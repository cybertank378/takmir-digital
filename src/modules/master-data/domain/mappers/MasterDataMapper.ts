import type {
  ActivityIndicatorMasterItem,
  ActivitySectionCode,
  FacilityMasterItem,
  ReferenceMasterItem,
  RegionMasterItem,
} from "@/modules/master-data/domain/types/MasterDataTypes";

export interface DistrictRow {
  readonly code: string;
  readonly name: string;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface SubDistrictRow {
  readonly code: string;
  readonly districtCode: string;
  readonly name: string;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly district?: { readonly name: string } | null;
}

export interface FacilityMasterRow {
  readonly id: string;
  readonly code: string;
  readonly category: string;
  readonly name: string;
  readonly defaultUnit: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ActivityIndicatorRow {
  readonly id: string;
  readonly sectionCode: string;
  readonly sectionTitle: string;
  readonly questionCode: string;
  readonly label: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ReferenceItemRow {
  readonly id: string;
  readonly type: string;
  readonly code: string;
  readonly label: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly metadata: unknown;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function toRegionDistrictDTO(row: DistrictRow): RegionMasterItem {
  return {
    id: `DISTRICT:${row.code}`,
    entity: "regions",
    regionType: "DISTRICT",
    code: row.code,
    name: row.name,
    districtCode: null,
    districtName: null,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toRegionSubDistrictDTO(row: SubDistrictRow): RegionMasterItem {
  return {
    id: `SUB_DISTRICT:${row.code}`,
    entity: "regions",
    regionType: "SUB_DISTRICT",
    code: row.code,
    name: row.name,
    districtCode: row.districtCode,
    districtName: row.district?.name ?? null,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toFacilityMasterDTO(row: FacilityMasterRow): FacilityMasterItem {
  return {
    id: row.id,
    entity: "facility-masters",
    code: row.code,
    category: row.category,
    name: row.name,
    defaultUnit: row.defaultUnit,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toActivityIndicatorDTO(row: ActivityIndicatorRow): ActivityIndicatorMasterItem {
  return {
    id: row.id,
    entity: "activity-indicators",
    sectionCode: row.sectionCode as ActivitySectionCode,
    sectionTitle: row.sectionTitle,
    questionCode: row.questionCode,
    label: row.label,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toReferenceItemDTO(row: ReferenceItemRow): ReferenceMasterItem {
  return {
    id: row.id,
    entity: "references",
    type: row.type,
    code: row.code,
    label: row.label,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
    metadata: isPlainRecord(row.metadata) ? row.metadata : null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
