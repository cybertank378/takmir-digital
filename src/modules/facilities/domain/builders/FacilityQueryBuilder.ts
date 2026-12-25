import type { Prisma } from "@/libs/prisma";
import type { DefaultFacilityItem } from "@/modules/facilities/domain/constants/defaultFacilities";
import type { UpsertFacilityInput } from "@/modules/facilities/domain/types/FacilityTypes";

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

export const FACILITY_DTO_SELECT = {
  id: true,
  mosqueId: true,
  category: true,
  name: true,
  unit: true,
  qty: true,
  condition: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.MosqueFacilitySelect;

export type FacilityRow = Prisma.MosqueFacilityGetPayload<{
  select: typeof FACILITY_DTO_SELECT;
}>;

export type FacilityFullRow = Prisma.MosqueFacilityGetPayload<Record<string, never>>;

export function buildCountActiveFacilitiesArgs(mosqueId: string) {
  return {
    where: { mosqueId, deletedAt: null },
  } satisfies Prisma.MosqueFacilityCountArgs;
}

export function buildSeedDefaultFacilitiesArgs(
  mosqueId: string,
  items: readonly DefaultFacilityItem[],
) {
  return {
    data: items.map((item) => ({
      mosqueId,
      category: item.category,
      name: item.name,
      unit: item.unit,
      qty: 0,
    })),
  } satisfies Prisma.MosqueFacilityCreateManyArgs;
}

export function buildListActiveFacilitiesArgs(mosqueId: string) {
  return {
    where: { mosqueId, deletedAt: null },
    select: FACILITY_DTO_SELECT,
    orderBy: [{ category: "asc" as const }, { name: "asc" as const }],
  } satisfies Prisma.MosqueFacilityFindManyArgs;
}

export function buildFindFacilityByIdArgs(facilityId: string) {
  return {
    where: { id: facilityId },
  } satisfies Prisma.MosqueFacilityFindUniqueArgs;
}

export function buildUpdateFacilityArgs(input: UpsertFacilityInput & { readonly id: string }) {
  return {
    where: { id: input.id },
    data: {
      category: input.category,
      name: input.name,
      unit: input.unit,
      qty: input.qty,
      condition: input.condition ?? null,
      notes: input.notes ?? null,
    },
    select: FACILITY_DTO_SELECT,
  } satisfies Prisma.MosqueFacilityUpdateArgs;
}

export function buildCreateFacilityArgs(input: UpsertFacilityInput) {
  return {
    data: {
      mosqueId: input.mosqueId,
      category: input.category,
      name: input.name,
      unit: input.unit,
      qty: input.qty,
      condition: input.condition ?? null,
      notes: input.notes ?? null,
    },
    select: FACILITY_DTO_SELECT,
  } satisfies Prisma.MosqueFacilityCreateArgs;
}

export function buildSoftDeleteFacilityArgs(facilityId: string, mosqueId: string, deletedAt: Date) {
  return {
    where: { id: facilityId, mosqueId },
    data: { deletedAt },
  } satisfies Prisma.MosqueFacilityUpdateManyArgs;
}
