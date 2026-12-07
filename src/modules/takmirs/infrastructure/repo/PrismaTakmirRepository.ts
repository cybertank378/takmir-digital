import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/libs/prisma";
import { TakmirEntity } from "@/modules/takmirs/domain/entities/TakmirEntity";
import type { TakmirRepositoryPort } from "@/modules/takmirs/domain/interfaces/TakmirRepositoryPort";
import type {
  AddTakmirNuAmanahInput,
  TakmirDTO,
  TakmirNuAmanahDTO,
  UpsertTakmirInput,
} from "@/modules/takmirs/domain/types/TakmirTypes";

export class PrismaTakmirRepository implements TakmirRepositoryPort {
  constructor(private readonly db: PrismaClient = prisma) {}

  async listByMosque(mosqueId: string): Promise<readonly TakmirDTO[]> {
    const rows = await this.db.takmir.findMany({
      where: { mosqueId, deletedAt: null },
      include: {
        positions: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      mosqueId: row.mosqueId,
      fullName: row.fullName,
      gender: row.gender,
      birthPlace: row.birthPlace,
      birthDate: row.birthDate,
      lastEducation: row.lastEducation,
      pesantrenEducation: row.pesantrenEducation,
      pesantrenName: row.pesantrenName,
      phone: row.phone,
      address: row.address,
      position: row.positions[0]
        ? {
            id: row.positions[0].id,
            takmirId: row.positions[0].takmirId,
            mosqueId: row.positions[0].mosqueId,
            primaryRole: row.positions[0].primaryRole,
            bidang: row.positions[0].bidang,
            additionalTasks: row.positions[0].additionalTasks,
            servicePeriod: row.positions[0].servicePeriod,
            isActive: row.positions[0].isActive,
            competencies: row.positions[0].competencies,
          }
        : null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  }

  async findById(takmirId: string): Promise<TakmirEntity | null> {
    const row = await this.db.takmir.findUnique({
      where: { id: takmirId },
      include: {
        positions: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });
    if (!row) return null;

    return TakmirEntity.reconstitute(row.id, {
      mosqueId: row.mosqueId,
      fullName: row.fullName,
      gender: row.gender,
      birthPlace: row.birthPlace,
      birthDate: row.birthDate,
      lastEducation: row.lastEducation,
      pesantrenEducation: row.pesantrenEducation,
      pesantrenName: row.pesantrenName,
      phone: row.phone,
      address: row.address,
      deletedAt: row.deletedAt,
      position: row.positions[0]
        ? {
            id: row.positions[0].id,
            takmirId: row.positions[0].takmirId,
            mosqueId: row.positions[0].mosqueId,
            primaryRole: row.positions[0].primaryRole,
            bidang: row.positions[0].bidang,
            additionalTasks: row.positions[0].additionalTasks,
            servicePeriod: row.positions[0].servicePeriod,
            isActive: row.positions[0].isActive,
            competencies: row.positions[0].competencies,
          }
        : null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async upsertWithPosition(input: UpsertTakmirInput): Promise<TakmirDTO> {
    const takmirId = await this.db.$transaction(async (tx) => {
      if (input.id) {
        await tx.takmir.update({
          where: { id: input.id },
          data: {
            fullName: input.fullName,
            gender: input.gender ?? null,
            birthPlace: input.birthPlace ?? null,
            birthDate: input.birthDate ?? null,
            lastEducation: input.lastEducation ?? null,
            pesantrenEducation: input.pesantrenEducation,
            pesantrenName: input.pesantrenName ?? null,
            phone: input.phone,
            address: input.address ?? null,
          },
        });

        const existingPos = await tx.takmirPosition.findFirst({
          where: { takmirId: input.id, mosqueId: input.mosqueId },
        });

        if (existingPos) {
          await tx.takmirPosition.update({
            where: { id: existingPos.id },
            data: {
              primaryRole: input.primaryRole,
              bidang: [...input.bidang],
              additionalTasks: input.additionalTasks ?? null,
              servicePeriod: input.servicePeriod ?? null,
              isActive: input.isActive,
              competencies: [...input.competencies],
            },
          });
        } else {
          await tx.takmirPosition.create({
            data: {
              takmirId: input.id,
              mosqueId: input.mosqueId,
              primaryRole: input.primaryRole,
              bidang: [...input.bidang],
              additionalTasks: input.additionalTasks ?? null,
              servicePeriod: input.servicePeriod ?? null,
              isActive: input.isActive,
              competencies: [...input.competencies],
            },
          });
        }

        return input.id;
      }

      const created = await tx.takmir.create({
        data: {
          mosqueId: input.mosqueId,
          fullName: input.fullName,
          gender: input.gender ?? null,
          birthPlace: input.birthPlace ?? null,
          birthDate: input.birthDate ?? null,
          lastEducation: input.lastEducation ?? null,
          pesantrenEducation: input.pesantrenEducation,
          pesantrenName: input.pesantrenName ?? null,
          phone: input.phone,
          address: input.address ?? null,
        },
      });

      await tx.takmirPosition.create({
        data: {
          takmirId: created.id,
          mosqueId: input.mosqueId,
          primaryRole: input.primaryRole,
          bidang: [...input.bidang],
          additionalTasks: input.additionalTasks ?? null,
          servicePeriod: input.servicePeriod ?? null,
          isActive: input.isActive,
          competencies: [...input.competencies],
        },
      });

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
    const pos = await this.db.takmirPosition.findFirst({
      where: { takmirId, mosqueId },
    });
    if (!pos) return null;

    await this.db.takmirPosition.update({
      where: { id: pos.id },
      data: { isActive },
    });

    const reloaded = await this.findById(takmirId);
    return reloaded ? reloaded.toDTO() : null;
  }

  async softDelete(takmirId: string, mosqueId: string, deletedAt: Date): Promise<void> {
    await this.db.takmir.updateMany({
      where: { id: takmirId, mosqueId },
      data: { deletedAt },
    });
  }

  async listNuAmanahsByMosque(mosqueId: string): Promise<readonly TakmirNuAmanahDTO[]> {
    const rows = await this.db.takmirNuAmanah.findMany({
      where: {
        takmir: {
          mosqueId,
          deletedAt: null,
        },
      },
      include: {
        takmir: { select: { fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      takmirId: row.takmirId,
      takmirName: row.takmir.fullName,
      orgType: row.orgType,
      orgName: row.orgName,
      orgLevel: row.orgLevel,
      position: row.position,
      servicePeriod: row.servicePeriod,
      notes: row.notes,
    }));
  }

  async addNuAmanah(input: AddTakmirNuAmanahInput): Promise<TakmirNuAmanahDTO> {
    const row = await this.db.takmirNuAmanah.create({
      data: {
        takmirId: input.takmirId,
        orgType: input.orgType,
        orgName: input.orgName,
        orgLevel: input.orgLevel,
        position: input.position,
        servicePeriod: input.servicePeriod ?? null,
        notes: input.notes ?? null,
      },
      include: {
        takmir: { select: { fullName: true } },
      },
    });

    return {
      id: row.id,
      takmirId: row.takmirId,
      takmirName: row.takmir.fullName,
      orgType: row.orgType,
      orgName: row.orgName,
      orgLevel: row.orgLevel,
      position: row.position,
      servicePeriod: row.servicePeriod,
      notes: row.notes,
    };
  }

  async findNuAmanahById(
    amanahId: string,
  ): Promise<{ readonly id: string; readonly mosqueId: string } | null> {
    const row = await this.db.takmirNuAmanah.findUnique({
      where: { id: amanahId },
      select: {
        id: true,
        takmir: { select: { mosqueId: true } },
      },
    });
    if (!row) return null;
    return { id: row.id, mosqueId: row.takmir.mosqueId };
  }

  async deleteNuAmanah(amanahId: string): Promise<void> {
    await this.db.takmirNuAmanah.delete({ where: { id: amanahId } });
  }
}
