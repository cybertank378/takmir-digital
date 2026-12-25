export const MASTER_DATA_ENTITIES = [
  "regions",
  "facility-masters",
  "activity-indicators",
  "references",
] as const;

export type MasterDataEntity = (typeof MASTER_DATA_ENTITIES)[number];

export function isMasterDataEntity(value: string): value is MasterDataEntity {
  return (MASTER_DATA_ENTITIES as readonly string[]).includes(value);
}

export type RegionType = "DISTRICT" | "SUB_DISTRICT";

export type ActivitySectionCode = "A" | "B" | "C" | "D" | "E" | "F" | "G";

export type MasterDataStatusFilter = "all" | "active" | "inactive";

export interface RegionMasterItem {
  readonly id: string;
  readonly entity: "regions";
  readonly regionType: RegionType;
  readonly code: string;
  readonly name: string;
  readonly districtCode: string | null;
  readonly districtName: string | null;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface FacilityMasterItem {
  readonly id: string;
  readonly entity: "facility-masters";
  readonly code: string;
  readonly category: string;
  readonly name: string;
  readonly defaultUnit: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ActivityIndicatorMasterItem {
  readonly id: string;
  readonly entity: "activity-indicators";
  readonly sectionCode: ActivitySectionCode;
  readonly sectionTitle: string;
  readonly questionCode: string;
  readonly label: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ReferenceMasterItem {
  readonly id: string;
  readonly entity: "references";
  readonly type: string;
  readonly code: string;
  readonly label: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly metadata: Record<string, unknown> | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface MasterDataItemMap {
  readonly regions: RegionMasterItem;
  readonly "facility-masters": FacilityMasterItem;
  readonly "activity-indicators": ActivityIndicatorMasterItem;
  readonly references: ReferenceMasterItem;
}

export type MasterDataItem = MasterDataItemMap[MasterDataEntity];
