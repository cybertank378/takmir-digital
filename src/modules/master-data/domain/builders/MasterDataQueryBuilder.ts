import { Prisma } from "@/libs/prisma";
import type {
  CreateActivityIndicatorInputDTO,
  CreateFacilityMasterInputDTO,
  CreateReferenceItemInputDTO,
  CreateRegionInputDTO,
  ListMasterDataQueryDTO,
  UpdateActivityIndicatorInputDTO,
  UpdateFacilityMasterInputDTO,
  UpdateReferenceItemInputDTO,
  UpdateRegionInputDTO,
} from "@/modules/master-data/domain/dto/MasterDataRequestDTO";
import type {
  ActivitySectionCode,
  MasterDataStatusFilter,
  RegionType,
} from "@/modules/master-data/domain/types/MasterDataTypes";

export interface NormalizedMasterDataQuery {
  readonly page: number;
  readonly limit: number;
  readonly skip: number;
  readonly search?: string;
  readonly status: MasterDataStatusFilter;
  readonly regionType?: RegionType;
  readonly districtCode?: string;
  readonly category?: string;
  readonly sectionCode?: ActivitySectionCode;
  readonly referenceType?: string;
}

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

export function buildMasterDataQuery(
  input: ListMasterDataQueryDTO = {},
): NormalizedMasterDataQuery {
  const rawPage = typeof input.page === "number" && Number.isFinite(input.page) ? input.page : 1;
  const page = Math.max(1, Math.trunc(rawPage));

  const rawLimit =
    typeof input.limit === "number" && Number.isFinite(input.limit) ? input.limit : DEFAULT_LIMIT;
  const limit = Math.min(MAX_LIMIT, Math.max(1, Math.trunc(rawLimit)));

  const status: MasterDataStatusFilter =
    input.status === "active" || input.status === "inactive" ? input.status : "all";

  return {
    page,
    limit,
    skip: (page - 1) * limit,
    search: input.search?.trim() || undefined,
    status,
    regionType: input.regionType,
    districtCode: input.districtCode?.trim() || undefined,
    category: input.category?.trim() || undefined,
    sectionCode: input.sectionCode,
    referenceType: input.referenceType?.trim() || undefined,
  };
}

export function parseRegionCompositeId(id: string): {
  readonly regionType: RegionType;
  readonly code: string;
} {
  if (id.startsWith("DISTRICT:")) {
    return { regionType: "DISTRICT", code: id.slice("DISTRICT:".length) };
  }
  if (id.startsWith("SUB_DISTRICT:")) {
    return { regionType: "SUB_DISTRICT", code: id.slice("SUB_DISTRICT:".length) };
  }
  return { regionType: "DISTRICT", code: id };
}

export const MASTER_DATA_SUB_DISTRICT_INCLUDE = {
  district: { select: { name: true } },
} as const satisfies Prisma.SubDistrictInclude;

export function resolveIsActiveFilter(status: MasterDataStatusFilter): boolean | undefined {
  return status === "active" ? true : status === "inactive" ? false : undefined;
}

export function buildDistrictsFacetArgs() {
  return {
    select: { code: true, name: true },
    orderBy: { code: "asc" as const },
  } satisfies Prisma.DistrictFindManyArgs;
}

export function buildSubDistrictListArgs(query: NormalizedMasterDataQuery) {
  const isActiveFilter = resolveIsActiveFilter(query.status);
  const where: Prisma.SubDistrictWhereInput = {
    ...(isActiveFilter !== undefined ? { isActive: isActiveFilter } : {}),
    ...(query.districtCode ? { districtCode: query.districtCode } : {}),
    ...(query.search
      ? {
          OR: [
            { code: { contains: query.search, mode: "insensitive" } },
            { name: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return {
    findManyArgs: {
      where,
      include: MASTER_DATA_SUB_DISTRICT_INCLUDE,
      orderBy: { code: "asc" as const },
      skip: query.skip,
      take: query.limit,
    } satisfies Prisma.SubDistrictFindManyArgs,
    countArgs: { where } satisfies Prisma.SubDistrictCountArgs,
  };
}

export function buildDistrictListArgs(query: NormalizedMasterDataQuery) {
  const isActiveFilter = resolveIsActiveFilter(query.status);
  const where: Prisma.DistrictWhereInput = {
    ...(isActiveFilter !== undefined ? { isActive: isActiveFilter } : {}),
    ...(query.search
      ? {
          OR: [
            { code: { contains: query.search, mode: "insensitive" } },
            { name: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return {
    findManyArgs: {
      where,
      orderBy: { code: "asc" as const },
      skip: query.skip,
      take: query.limit,
    } satisfies Prisma.DistrictFindManyArgs,
    countArgs: { where } satisfies Prisma.DistrictCountArgs,
  };
}

export function buildFacilityMasterListArgs(query: NormalizedMasterDataQuery) {
  const isActiveFilter = resolveIsActiveFilter(query.status);
  const where: Prisma.FacilityMasterWhereInput = {
    ...(isActiveFilter !== undefined ? { isActive: isActiveFilter } : {}),
    ...(query.category ? { category: query.category } : {}),
    ...(query.search
      ? {
          OR: [
            { code: { contains: query.search, mode: "insensitive" } },
            { name: { contains: query.search, mode: "insensitive" } },
            { category: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return {
    findManyArgs: {
      where,
      orderBy: [{ sortOrder: "asc" as const }, { name: "asc" as const }],
      skip: query.skip,
      take: query.limit,
    } satisfies Prisma.FacilityMasterFindManyArgs,
    countArgs: { where } satisfies Prisma.FacilityMasterCountArgs,
    categoriesArgs: {
      distinct: ["category" as const],
      select: { category: true },
      orderBy: { category: "asc" as const },
    } satisfies Prisma.FacilityMasterFindManyArgs,
  };
}

export function buildActivityIndicatorListArgs(query: NormalizedMasterDataQuery) {
  const isActiveFilter = resolveIsActiveFilter(query.status);
  const where: Prisma.ActivityIndicatorWhereInput = {
    ...(isActiveFilter !== undefined ? { isActive: isActiveFilter } : {}),
    ...(query.sectionCode ? { sectionCode: query.sectionCode } : {}),
    ...(query.search
      ? {
          OR: [
            { questionCode: { contains: query.search, mode: "insensitive" } },
            { sectionTitle: { contains: query.search, mode: "insensitive" } },
            { label: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return {
    findManyArgs: {
      where,
      orderBy: [{ sortOrder: "asc" as const }, { questionCode: "asc" as const }],
      skip: query.skip,
      take: query.limit,
    } satisfies Prisma.ActivityIndicatorFindManyArgs,
    countArgs: { where } satisfies Prisma.ActivityIndicatorCountArgs,
  };
}

export function buildReferenceItemListArgs(query: NormalizedMasterDataQuery) {
  const isActiveFilter = resolveIsActiveFilter(query.status);
  const where: Prisma.ReferenceItemWhereInput = {
    ...(isActiveFilter !== undefined ? { isActive: isActiveFilter } : {}),
    ...(query.referenceType ? { type: query.referenceType } : {}),
    ...(query.search
      ? {
          OR: [
            { type: { contains: query.search, mode: "insensitive" } },
            { code: { contains: query.search, mode: "insensitive" } },
            { label: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return {
    findManyArgs: {
      where,
      orderBy: [{ type: "asc" as const }, { sortOrder: "asc" as const }, { label: "asc" as const }],
      skip: query.skip,
      take: query.limit,
    } satisfies Prisma.ReferenceItemFindManyArgs,
    countArgs: { where } satisfies Prisma.ReferenceItemCountArgs,
    typesArgs: {
      distinct: ["type" as const],
      select: { type: true },
      orderBy: { type: "asc" as const },
    } satisfies Prisma.ReferenceItemFindManyArgs,
  };
}

export function buildFindSubDistrictByCodeArgs(code: string) {
  return {
    where: { code },
    include: MASTER_DATA_SUB_DISTRICT_INCLUDE,
  } satisfies Prisma.SubDistrictFindUniqueArgs;
}

export function buildFindDistrictByCodeArgs(code: string) {
  return {
    where: { code },
  } satisfies Prisma.DistrictFindUniqueArgs;
}

export function buildLegacySubDistrictListArgs(query: NormalizedMasterDataQuery) {
  const where: Prisma.SubDistrictWhereInput = {
    ...(query.districtCode ? { districtCode: query.districtCode } : {}),
    ...(query.search
      ? {
          OR: [
            { code: { contains: query.search, mode: "insensitive" } },
            { name: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return {
    findManyArgs: {
      where,
      select: {
        code: true,
        districtCode: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        district: { select: { name: true } },
      },
      orderBy: { code: "asc" as const },
      skip: query.skip,
      take: query.limit,
    } satisfies Prisma.SubDistrictFindManyArgs,
    countArgs: { where } satisfies Prisma.SubDistrictCountArgs,
  };
}

export function buildLegacyDistrictListArgs(query: NormalizedMasterDataQuery) {
  const where: Prisma.DistrictWhereInput = {
    ...(query.search
      ? {
          OR: [
            { code: { contains: query.search, mode: "insensitive" } },
            { name: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return {
    findManyArgs: {
      where,
      select: {
        code: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { code: "asc" as const },
      skip: query.skip,
      take: query.limit,
    } satisfies Prisma.DistrictFindManyArgs,
    countArgs: { where } satisfies Prisma.DistrictCountArgs,
  };
}

export function buildLegacyFindSubDistrictByCodeArgs(code: string) {
  return {
    where: { code },
    select: {
      code: true,
      districtCode: true,
      name: true,
      createdAt: true,
      updatedAt: true,
      district: { select: { name: true } },
    },
  } satisfies Prisma.SubDistrictFindUniqueArgs;
}

export function buildLegacyFindDistrictByCodeArgs(code: string) {
  return {
    where: { code },
    select: {
      code: true,
      name: true,
      createdAt: true,
      updatedAt: true,
    },
  } satisfies Prisma.DistrictFindUniqueArgs;
}

export function buildFindByIdWhereArgs(id: string) {
  return {
    where: { id },
  };
}

export function buildCreateSubDistrictArgs(dto: CreateRegionInputDTO) {
  return {
    data: {
      code: dto.code,
      name: dto.name,
      districtCode: dto.districtCode ?? "",
      isActive: dto.isActive ?? true,
    },
    include: MASTER_DATA_SUB_DISTRICT_INCLUDE,
  } satisfies Prisma.SubDistrictCreateArgs;
}

export function buildCreateDistrictArgs(dto: CreateRegionInputDTO) {
  return {
    data: {
      code: dto.code,
      name: dto.name,
      isActive: dto.isActive ?? true,
    },
  } satisfies Prisma.DistrictCreateArgs;
}

export function buildCreateFacilityMasterArgs(dto: CreateFacilityMasterInputDTO) {
  return {
    data: {
      code: dto.code,
      category: dto.category,
      name: dto.name,
      defaultUnit: dto.defaultUnit,
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
    },
  } satisfies Prisma.FacilityMasterCreateArgs;
}

export function buildCreateActivityIndicatorArgs(dto: CreateActivityIndicatorInputDTO) {
  return {
    data: {
      sectionCode: dto.sectionCode,
      sectionTitle: dto.sectionTitle,
      questionCode: dto.questionCode,
      label: dto.label,
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
    },
  } satisfies Prisma.ActivityIndicatorCreateArgs;
}

export function buildCreateReferenceItemArgs(dto: CreateReferenceItemInputDTO) {
  return {
    data: {
      type: dto.type,
      code: dto.code,
      label: dto.label,
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
      metadata: dto.metadata ? (dto.metadata as Prisma.InputJsonValue) : Prisma.JsonNull,
    },
  } satisfies Prisma.ReferenceItemCreateArgs;
}

export function buildUpdateSubDistrictArgs(code: string, dto: UpdateRegionInputDTO) {
  return {
    where: { code },
    data: {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.districtCode !== undefined ? { districtCode: dto.districtCode } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    },
    include: MASTER_DATA_SUB_DISTRICT_INCLUDE,
  } satisfies Prisma.SubDistrictUpdateArgs;
}

export function buildUpdateDistrictArgs(code: string, dto: UpdateRegionInputDTO) {
  return {
    where: { code },
    data: {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    },
  } satisfies Prisma.DistrictUpdateArgs;
}

export function buildUpdateFacilityMasterArgs(id: string, dto: UpdateFacilityMasterInputDTO) {
  return {
    where: { id },
    data: {
      ...(dto.code !== undefined ? { code: dto.code } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.defaultUnit !== undefined ? { defaultUnit: dto.defaultUnit } : {}),
      ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    },
  } satisfies Prisma.FacilityMasterUpdateArgs;
}

export function buildUpdateActivityIndicatorArgs(id: string, dto: UpdateActivityIndicatorInputDTO) {
  return {
    where: { id },
    data: {
      ...(dto.sectionCode !== undefined ? { sectionCode: dto.sectionCode } : {}),
      ...(dto.sectionTitle !== undefined ? { sectionTitle: dto.sectionTitle } : {}),
      ...(dto.questionCode !== undefined ? { questionCode: dto.questionCode } : {}),
      ...(dto.label !== undefined ? { label: dto.label } : {}),
      ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    },
  } satisfies Prisma.ActivityIndicatorUpdateArgs;
}

export function buildUpdateReferenceItemArgs(id: string, dto: UpdateReferenceItemInputDTO) {
  return {
    where: { id },
    data: {
      ...(dto.type !== undefined ? { type: dto.type } : {}),
      ...(dto.code !== undefined ? { code: dto.code } : {}),
      ...(dto.label !== undefined ? { label: dto.label } : {}),
      ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      ...(dto.metadata !== undefined
        ? {
            metadata: dto.metadata ? (dto.metadata as Prisma.InputJsonValue) : Prisma.JsonNull,
          }
        : {}),
    },
  } satisfies Prisma.ReferenceItemUpdateArgs;
}
