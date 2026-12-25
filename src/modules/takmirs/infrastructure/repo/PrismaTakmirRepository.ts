import { prisma } from "@/libs/prisma";
import {
  buildCreateNuAmanahArgs,
  buildCreateTakmirArgs,
  buildCreateTakmirPositionArgs,
  buildDeleteNuAmanahArgs,
  buildFindNuAmanahByIdArgs,
  buildFindTakmirByIdArgs,
  buildFindTakmirPositionArgs,
  buildListNuAmanahsByMosqueArgs,
  buildListTakmirsByMosqueArgs,
  buildSoftDeleteTakmirArgs,
  buildUpdateTakmirArgs,
  buildUpdateTakmirPositionArgs,
  buildUpdateTakmirPositionStatusArgs,
} from "@/modules/takmirs/domain/builders/TakmirQueryBuilder";
import type { TakmirEntity } from "@/modules/takmirs/domain/entities/TakmirEntity";
import type { TakmirRepositoryPort } from "@/modules/takmirs/domain/interfaces/TakmirRepositoryPort";
import {
  mapTakmirNuAmanahRowToDTO,
  mapTakmirRowToDTO,
  mapTakmirRowToEntity,
} from "@/modules/takmirs/domain/mappers/TakmirMapper";
import type {
  AddTakmirNuAmanahInput,
  TakmirDTO,
  TakmirNuAmanahDTO,
  UpsertTakmirInput,
} from "@/modules/takmirs/domain/types/TakmirTypes";

export class PrismaTakmirRepository implements TakmirRepositoryPort {
  async listByMosque(mosqueId: string): Promise<readonly TakmirDTO[]> {
    const rows = await prisma.takmir.findMany(buildListTakmirsByMosqueArgs(mosqueId));
    return rows.map(mapTakmirRowToDTO);
  }

  async findById(takmirId: string): Promise<TakmirEntity | null> {
    const row = await prisma.takmir.findUnique(buildFindTakmirByIdArgs(takmirId));
    return row ? mapTakmirRowToEntity(row) : null;
  }

  async upsertWithPosition(input: UpsertTakmirInput): Promise<TakmirDTO> {
    const takmirId = await prisma.$transaction(async (tx) => {
      if (input.id) {
        await tx.takmir.update(buildUpdateTakmirArgs({ ...input, id: input.id }));

        const existingPos = await tx.takmirPosition.findFirst(
          buildFindTakmirPositionArgs(input.id, input.mosqueId),
        );

        if (existingPos) {
          await tx.takmirPosition.update(buildUpdateTakmirPositionArgs(existingPos.id, input));
        } else {
          await tx.takmirPosition.create(buildCreateTakmirPositionArgs(input.id, input));
        }

        return input.id;
      }

      const created = await tx.takmir.create(buildCreateTakmirArgs(input));

      await tx.takmirPosition.create(buildCreateTakmirPositionArgs(created.id, input));

      return created.id;
    });

    const reloaded = await this.findById(takmirId);
    if (!reloaded) {
      throw new Error("Failed to reload takmir after upsert");
    }
    return reloaded.toDTO();
  }

  async updatePositionStatus(
    takmirId: string,
    mosqueId: string,
    isActive: boolean,
  ): Promise<TakmirDTO | null> {
    const pos = await prisma.takmirPosition.findFirst(
      buildFindTakmirPositionArgs(takmirId, mosqueId),
    );
    if (!pos) return null;

    await prisma.takmirPosition.update(buildUpdateTakmirPositionStatusArgs(pos.id, isActive));

    const reloaded = await this.findById(takmirId);
    return reloaded ? reloaded.toDTO() : null;
  }

  async softDelete(takmirId: string, mosqueId: string, deletedAt: Date): Promise<void> {
    await prisma.takmir.updateMany(buildSoftDeleteTakmirArgs(takmirId, mosqueId, deletedAt));
  }

  async listNuAmanahsByMosque(mosqueId: string): Promise<readonly TakmirNuAmanahDTO[]> {
    const rows = await prisma.takmirNuAmanah.findMany(buildListNuAmanahsByMosqueArgs(mosqueId));
    return rows.map(mapTakmirNuAmanahRowToDTO);
  }

  async addNuAmanah(input: AddTakmirNuAmanahInput): Promise<TakmirNuAmanahDTO> {
    const row = await prisma.takmirNuAmanah.create(buildCreateNuAmanahArgs(input));
    return mapTakmirNuAmanahRowToDTO(row);
  }

  async findNuAmanahById(
    amanahId: string,
  ): Promise<{ readonly id: string; readonly mosqueId: string } | null> {
    const row = await prisma.takmirNuAmanah.findUnique(buildFindNuAmanahByIdArgs(amanahId));
    if (!row) return null;
    return { id: row.id, mosqueId: row.takmir.mosqueId };
  }

  async deleteNuAmanah(amanahId: string): Promise<void> {
    await prisma.takmirNuAmanah.delete(buildDeleteNuAmanahArgs(amanahId));
  }
}
