import { ConflictError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { Prisma, prisma } from "@/libs/prisma";
import {
  buildActivityIndicatorListArgs,
  buildCreateActivityIndicatorArgs,
  buildCreateDistrictArgs,
  buildCreateFacilityMasterArgs,
  buildCreateReferenceItemArgs,
  buildCreateSubDistrictArgs,
  buildDistrictListArgs,
  buildDistrictsFacetArgs,
  buildFacilityMasterListArgs,
  buildFindByIdWhereArgs,
  buildFindDistrictByCodeArgs,
  buildFindSubDistrictByCodeArgs,
  buildLegacyDistrictListArgs,
  buildLegacyFindDistrictByCodeArgs,
  buildLegacyFindSubDistrictByCodeArgs,
  buildLegacySubDistrictListArgs,
  buildReferenceItemListArgs,
  buildSubDistrictListArgs,
  buildUpdateActivityIndicatorArgs,
  buildUpdateDistrictArgs,
  buildUpdateFacilityMasterArgs,
  buildUpdateReferenceItemArgs,
  buildUpdateSubDistrictArgs,
  type NormalizedMasterDataQuery,
  parseRegionCompositeId,
} from "@/modules/master-data/domain/builders/MasterDataQueryBuilder";
import type {
  CreateActivityIndicatorInputDTO,
  CreateFacilityMasterInputDTO,
  CreateMasterDataInputMap,
  CreateReferenceItemInputDTO,
  CreateRegionInputDTO,
  UpdateActivityIndicatorInputDTO,
  UpdateFacilityMasterInputDTO,
  UpdateMasterDataInputMap,
  UpdateReferenceItemInputDTO,
  UpdateRegionInputDTO,
} from "@/modules/master-data/domain/dto/MasterDataRequestDTO";
import type { MasterDataListResponseDTO } from "@/modules/master-data/domain/dto/MasterDataResponseDTO";
import type { MasterDataRepositoryPort } from "@/modules/master-data/domain/interfaces/MasterDataRepositoryPort";
import {
  toActivityIndicatorDTO,
  toFacilityMasterDTO,
  toReferenceItemDTO,
  toRegionDistrictDTO,
  toRegionSubDistrictDTO,
} from "@/modules/master-data/domain/mappers/MasterDataMapper";
import type {
  MasterDataEntity,
  MasterDataItemMap,
  RegionType,
} from "@/modules/master-data/domain/types/MasterDataTypes";

function isMissingColumnError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2022";
}

function handlePrismaError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new ConflictError("Data dengan kode atau nama tersebut sudah terdaftar.");
    }
    if (error.code === "P2003") {
      throw new ValidationError("Referensi relasi data induk tidak ditemukan.");
    }
  }
  throw error;
}

export class PrismaMasterDataRepository implements MasterDataRepositoryPort {
  async list<E extends MasterDataEntity>(
    entity: E,
    query: NormalizedMasterDataQuery,
  ): Promise<MasterDataListResponseDTO<E>> {
    if (entity === "regions") {
      const regionType: RegionType = query.regionType ?? "DISTRICT";
      const districtsFacet = await prisma.district.findMany(buildDistrictsFacetArgs());

      if (regionType === "SUB_DISTRICT") {
        try {
          const { findManyArgs, countArgs } = buildSubDistrictListArgs(query);
          const [rows, total] = await Promise.all([
            prisma.subDistrict.findMany(findManyArgs),
            prisma.subDistrict.count(countArgs),
          ]);

          return {
            entity,
            items: rows.map(toRegionSubDistrictDTO) as unknown as MasterDataItemMap[E][],
            total,
            page: query.page,
            limit: query.limit,
            totalPages: Math.max(1, Math.ceil(total / query.limit)),
            facets: { districts: districtsFacet },
          };
        } catch (error) {
          if (!isMissingColumnError(error)) throw error;
          if (query.status === "inactive") {
            return {
              entity,
              items: [],
              total: 0,
              page: query.page,
              limit: query.limit,
              totalPages: 1,
              facets: { districts: districtsFacet },
            };
          }
          const { findManyArgs, countArgs } = buildLegacySubDistrictListArgs(query);
          const [rows, total] = await Promise.all([
            prisma.subDistrict.findMany(findManyArgs),
            prisma.subDistrict.count(countArgs),
          ]);
          return {
            entity,
            items: rows.map((row) =>
              toRegionSubDistrictDTO({ ...row, isActive: true }),
            ) as unknown as MasterDataItemMap[E][],
            total,
            page: query.page,
            limit: query.limit,
            totalPages: Math.max(1, Math.ceil(total / query.limit)),
            facets: { districts: districtsFacet },
          };
        }
      }

      try {
        const { findManyArgs, countArgs } = buildDistrictListArgs(query);
        const [rows, total] = await Promise.all([
          prisma.district.findMany(findManyArgs),
          prisma.district.count(countArgs),
        ]);

        return {
          entity,
          items: rows.map(toRegionDistrictDTO) as unknown as MasterDataItemMap[E][],
          total,
          page: query.page,
          limit: query.limit,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
          facets: { districts: districtsFacet },
        };
      } catch (error) {
        if (!isMissingColumnError(error)) throw error;
        if (query.status === "inactive") {
          return {
            entity,
            items: [],
            total: 0,
            page: query.page,
            limit: query.limit,
            totalPages: 1,
            facets: { districts: districtsFacet },
          };
        }
        const { findManyArgs, countArgs } = buildLegacyDistrictListArgs(query);
        const [rows, total] = await Promise.all([
          prisma.district.findMany(findManyArgs),
          prisma.district.count(countArgs),
        ]);
        return {
          entity,
          items: rows.map((row) =>
            toRegionDistrictDTO({ ...row, isActive: true }),
          ) as unknown as MasterDataItemMap[E][],
          total,
          page: query.page,
          limit: query.limit,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
          facets: { districts: districtsFacet },
        };
      }
    }

    if (entity === "facility-masters") {
      const { findManyArgs, countArgs, categoriesArgs } = buildFacilityMasterListArgs(query);
      const [rows, total, categoryRows] = await Promise.all([
        prisma.facilityMaster.findMany(findManyArgs),
        prisma.facilityMaster.count(countArgs),
        prisma.facilityMaster.findMany(categoriesArgs),
      ]);

      return {
        entity,
        items: rows.map(toFacilityMasterDTO) as unknown as MasterDataItemMap[E][],
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
        facets: { categories: categoryRows.map((c) => c.category) },
      };
    }

    if (entity === "activity-indicators") {
      const { findManyArgs, countArgs } = buildActivityIndicatorListArgs(query);
      const [rows, total] = await Promise.all([
        prisma.activityIndicator.findMany(findManyArgs),
        prisma.activityIndicator.count(countArgs),
      ]);

      return {
        entity,
        items: rows.map(toActivityIndicatorDTO) as unknown as MasterDataItemMap[E][],
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      };
    }

    const { findManyArgs, countArgs, typesArgs } = buildReferenceItemListArgs(query);
    const [rows, total, typeRows] = await Promise.all([
      prisma.referenceItem.findMany(findManyArgs),
      prisma.referenceItem.count(countArgs),
      prisma.referenceItem.findMany(typesArgs),
    ]);

    return {
      entity,
      items: rows.map(toReferenceItemDTO) as unknown as MasterDataItemMap[E][],
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
      facets: { referenceTypes: typeRows.map((t) => t.type) },
    };
  }

  async findById<E extends MasterDataEntity>(
    entity: E,
    id: string,
  ): Promise<MasterDataItemMap[E] | null> {
    if (entity === "regions") {
      const parsed = parseRegionCompositeId(id);
      if (parsed.regionType === "SUB_DISTRICT") {
        try {
          const row = await prisma.subDistrict.findUnique(
            buildFindSubDistrictByCodeArgs(parsed.code),
          );
          return (row ? toRegionSubDistrictDTO(row) : null) as MasterDataItemMap[E] | null;
        } catch (error) {
          if (!isMissingColumnError(error)) throw error;
          const row = await prisma.subDistrict.findUnique(
            buildLegacyFindSubDistrictByCodeArgs(parsed.code),
          );
          return (row ? toRegionSubDistrictDTO({ ...row, isActive: true }) : null) as
            | MasterDataItemMap[E]
            | null;
        }
      }
      try {
        const row = await prisma.district.findUnique(buildFindDistrictByCodeArgs(parsed.code));
        return (row ? toRegionDistrictDTO(row) : null) as MasterDataItemMap[E] | null;
      } catch (error) {
        if (!isMissingColumnError(error)) throw error;
        const row = await prisma.district.findUnique(
          buildLegacyFindDistrictByCodeArgs(parsed.code),
        );
        return (row ? toRegionDistrictDTO({ ...row, isActive: true }) : null) as
          | MasterDataItemMap[E]
          | null;
      }
    }

    if (entity === "facility-masters") {
      const row = await prisma.facilityMaster.findUnique(buildFindByIdWhereArgs(id));
      return (row ? toFacilityMasterDTO(row) : null) as MasterDataItemMap[E] | null;
    }

    if (entity === "activity-indicators") {
      const row = await prisma.activityIndicator.findUnique(buildFindByIdWhereArgs(id));
      return (row ? toActivityIndicatorDTO(row) : null) as MasterDataItemMap[E] | null;
    }

    const row = await prisma.referenceItem.findUnique(buildFindByIdWhereArgs(id));
    return (row ? toReferenceItemDTO(row) : null) as MasterDataItemMap[E] | null;
  }

  async create<E extends MasterDataEntity>(
    entity: E,
    input: CreateMasterDataInputMap[E],
  ): Promise<MasterDataItemMap[E]> {
    try {
      if (entity === "regions") {
        const dto = input as CreateRegionInputDTO;
        if (dto.regionType === "SUB_DISTRICT") {
          const row = await prisma.subDistrict.create(buildCreateSubDistrictArgs(dto));
          return toRegionSubDistrictDTO(row) as unknown as MasterDataItemMap[E];
        }

        const row = await prisma.district.create(buildCreateDistrictArgs(dto));
        return toRegionDistrictDTO(row) as unknown as MasterDataItemMap[E];
      }

      if (entity === "facility-masters") {
        const dto = input as CreateFacilityMasterInputDTO;
        const row = await prisma.facilityMaster.create(buildCreateFacilityMasterArgs(dto));
        return toFacilityMasterDTO(row) as unknown as MasterDataItemMap[E];
      }

      if (entity === "activity-indicators") {
        const dto = input as CreateActivityIndicatorInputDTO;
        const row = await prisma.activityIndicator.create(buildCreateActivityIndicatorArgs(dto));
        return toActivityIndicatorDTO(row) as unknown as MasterDataItemMap[E];
      }

      const dto = input as CreateReferenceItemInputDTO;
      const row = await prisma.referenceItem.create(buildCreateReferenceItemArgs(dto));
      return toReferenceItemDTO(row) as unknown as MasterDataItemMap[E];
    } catch (error) {
      handlePrismaError(error);
    }
  }

  async update<E extends MasterDataEntity>(
    entity: E,
    id: string,
    input: UpdateMasterDataInputMap[E],
  ): Promise<MasterDataItemMap[E] | null> {
    try {
      if (entity === "regions") {
        const dto = input as UpdateRegionInputDTO;
        const parsed = parseRegionCompositeId(id);
        const regionType = dto.regionType ?? parsed.regionType;

        if (regionType === "SUB_DISTRICT") {
          const existing = await prisma.subDistrict.findUnique(
            buildFindDistrictByCodeArgs(parsed.code),
          );
          if (!existing) return null;

          const row = await prisma.subDistrict.update(buildUpdateSubDistrictArgs(parsed.code, dto));
          return toRegionSubDistrictDTO(row) as unknown as MasterDataItemMap[E];
        }

        const existing = await prisma.district.findUnique(buildFindDistrictByCodeArgs(parsed.code));
        if (!existing) return null;

        const row = await prisma.district.update(buildUpdateDistrictArgs(parsed.code, dto));
        return toRegionDistrictDTO(row) as unknown as MasterDataItemMap[E];
      }

      if (entity === "facility-masters") {
        const dto = input as UpdateFacilityMasterInputDTO;
        const existing = await prisma.facilityMaster.findUnique(buildFindByIdWhereArgs(id));
        if (!existing) return null;

        const row = await prisma.facilityMaster.update(buildUpdateFacilityMasterArgs(id, dto));
        return toFacilityMasterDTO(row) as unknown as MasterDataItemMap[E];
      }

      if (entity === "activity-indicators") {
        const dto = input as UpdateActivityIndicatorInputDTO;
        const existing = await prisma.activityIndicator.findUnique(buildFindByIdWhereArgs(id));
        if (!existing) return null;

        const row = await prisma.activityIndicator.update(
          buildUpdateActivityIndicatorArgs(id, dto),
        );
        return toActivityIndicatorDTO(row) as unknown as MasterDataItemMap[E];
      }

      const dto = input as UpdateReferenceItemInputDTO;
      const existing = await prisma.referenceItem.findUnique(buildFindByIdWhereArgs(id));
      if (!existing) return null;

      const row = await prisma.referenceItem.update(buildUpdateReferenceItemArgs(id, dto));
      return toReferenceItemDTO(row) as unknown as MasterDataItemMap[E];
    } catch (error) {
      handlePrismaError(error);
    }
  }

  async deactivate<E extends MasterDataEntity>(
    entity: E,
    id: string,
  ): Promise<MasterDataItemMap[E] | null> {
    return this.update(entity, id, { isActive: false } as UpdateMasterDataInputMap[E]);
  }
}
