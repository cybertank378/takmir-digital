import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/libs/prisma";
import type { DefaultFacilityItem } from "@/modules/facilities/domain/constants/defaultFacilities";
import { MosqueFacilityEntity } from "@/modules/facilities/domain/entities/MosqueFacilityEntity";
import type { FacilityRepositoryPort } from "@/modules/facilities/domain/interfaces/FacilityRepositoryPort";
import type {
  FacilityDTO,
  UpsertFacilityInput,
} from "@/modules/facilities/domain/types/FacilityTypes";

export class PrismaFacilityRepository implements FacilityRepositoryPort {
  constructor(private readonly db: PrismaClient = prisma) {}

  async countActiveByMosque(mosqueId: string): Promise<number> {
    return this.db.mosqueFacility.count({
      where: { mosqueId, deletedAt: null },
    });
  }

  async seedDefaults(mosqueId: string, items: readonly DefaultFacilityItem[]): Promise<number> {
    const result = await this.db.mosqueFacility.createMany({
      data: items.map((item) => ({
        mosqueId,
        category: item.category,
        name: item.name,
        unit: item.unit,
        qty: 0,
      })),
    });
    return result.count;
  }

  async listActiveByMosque(mosqueId: string): Promise<readonly FacilityDTO[]> {
    return this.db.mosqueFacility.findMany({
      where: { mosqueId, deletedAt: null },
      select: {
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
      },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });
  }

  async findById(facilityId: string): Promise<MosqueFacilityEntity | null> {
    const row = await this.db.mosqueFacility.findUnique({
      where: { id: facilityId },
    });
    if (!row) return null;
    return MosqueFacilityEntity.reconstitute(row.id, {
      mosqueId: row.mosqueId,
      category: row.category,
      name: row.name,
      unit: row.unit,
      qty: row.qty,
      condition: row.condition,
      notes: row.notes,
      deletedAt: row.deletedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async upsert(input: UpsertFacilityInput): Promise<FacilityDTO> {
    if (input.id) {
      return this.db.mosqueFacility.update({
        where: { id: input.id },
        data: {
          category: input.category,
          name: input.name,
          unit: input.unit,
          qty: input.qty,
          condition: input.condition ?? null,
          notes: input.notes ?? null,
        },
        select: {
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
        },
      });
    }

    return this.db.mosqueFacility.create({
      data: {
        mosqueId: input.mosqueId,
        category: input.category,
        name: input.name,
        unit: input.unit,
        qty: input.qty,
        condition: input.condition ?? null,
        notes: input.notes ?? null,
      },
      select: {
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
      },
    });
  }

  async softDelete(facilityId: string, mosqueId: string, deletedAt: Date): Promise<void> {
    await this.db.mosqueFacility.updateMany({
      where: { id: facilityId, mosqueId },
      data: { deletedAt },
    });
  }
}
