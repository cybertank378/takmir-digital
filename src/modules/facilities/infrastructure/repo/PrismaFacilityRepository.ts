import { prisma } from "@/libs/prisma";
import {
  buildCountActiveFacilitiesArgs,
  buildCreateFacilityArgs,
  buildFindFacilityByIdArgs,
  buildListActiveFacilitiesArgs,
  buildSeedDefaultFacilitiesArgs,
  buildSoftDeleteFacilityArgs,
  buildUpdateFacilityArgs,
} from "@/modules/facilities/domain/builders/FacilityQueryBuilder";
import type { DefaultFacilityItem } from "@/modules/facilities/domain/constants/defaultFacilities";
import type { MosqueFacilityEntity } from "@/modules/facilities/domain/entities/MosqueFacilityEntity";
import type { FacilityRepositoryPort } from "@/modules/facilities/domain/interfaces/FacilityRepositoryPort";
import {
  mapFacilityRowToDTO,
  mapFacilityRowToEntity,
} from "@/modules/facilities/domain/mappers/FacilityMapper";
import type {
  FacilityDTO,
  UpsertFacilityInput,
} from "@/modules/facilities/domain/types/FacilityTypes";

export class PrismaFacilityRepository implements FacilityRepositoryPort {
  async countActiveByMosque(mosqueId: string): Promise<number> {
    return prisma.mosqueFacility.count(buildCountActiveFacilitiesArgs(mosqueId));
  }

  async seedDefaults(mosqueId: string, items: readonly DefaultFacilityItem[]): Promise<number> {
    const result = await prisma.mosqueFacility.createMany(
      buildSeedDefaultFacilitiesArgs(mosqueId, items),
    );
    return result.count;
  }

  async listActiveByMosque(mosqueId: string): Promise<readonly FacilityDTO[]> {
    const rows = await prisma.mosqueFacility.findMany(buildListActiveFacilitiesArgs(mosqueId));
    return rows.map(mapFacilityRowToDTO);
  }

  async findById(facilityId: string): Promise<MosqueFacilityEntity | null> {
    const row = await prisma.mosqueFacility.findUnique(buildFindFacilityByIdArgs(facilityId));
    return row ? mapFacilityRowToEntity(row) : null;
  }

  async upsert(input: UpsertFacilityInput): Promise<FacilityDTO> {
    if (input.id) {
      const updated = await prisma.mosqueFacility.update(
        buildUpdateFacilityArgs({ ...input, id: input.id }),
      );
      return mapFacilityRowToDTO(updated);
    }

    const created = await prisma.mosqueFacility.create(buildCreateFacilityArgs(input));
    return mapFacilityRowToDTO(created);
  }

  async softDelete(facilityId: string, mosqueId: string, deletedAt: Date): Promise<void> {
    await prisma.mosqueFacility.updateMany(
      buildSoftDeleteFacilityArgs(facilityId, mosqueId, deletedAt),
    );
  }
}
