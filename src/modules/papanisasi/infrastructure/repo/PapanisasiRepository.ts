import { prisma } from "@/libs/prisma";
import { upgradeLtmnuRegistrationTier } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";
import { PapanisasiQueryBuilder } from "@/modules/papanisasi/domain/builders/PapanisasiQueryBuilder";
import type {
  CreatePapanisasiPersistenceInput,
  PapanisasiRepositoryPort,
  ReviewPapanisasiPersistenceInput,
} from "@/modules/papanisasi/domain/interfaces/PapanisasiInterfaces";
import {
  mapPapanisasiPhotoRowToRecord,
  mapPapanisasiRowToRecord,
} from "@/modules/papanisasi/domain/mappers/PapanisasiMapper";
import type { NormalizedPapanisasiQuery } from "@/modules/papanisasi/domain/types/PapanisasiFilter";
import type {
  MosquePapanisasiEligibility,
  PapanisasiPhotoRecord,
  PapanisasiRequestRecord,
} from "@/modules/papanisasi/domain/types/PapanisasiMetadata";

export class PapanisasiRepository implements PapanisasiRepositoryPort {
  async findMosqueEligibility(mosqueId: string): Promise<MosquePapanisasiEligibility | null> {
    const mosque = await prisma.mosque.findUnique(
      PapanisasiQueryBuilder.buildFindMosqueEligibilityArgs(mosqueId),
    );
    return mosque ?? null;
  }

  async hasActiveRequestForMosque(mosqueId: string): Promise<boolean> {
    const count = await prisma.papanisasiRequest.count(
      PapanisasiQueryBuilder.buildHasActiveRequestArgs(mosqueId),
    );
    return count > 0;
  }

  async createWithPhotos(
    input: CreatePapanisasiPersistenceInput,
  ): Promise<PapanisasiRequestRecord> {
    const row = await prisma.papanisasiRequest.create(
      PapanisasiQueryBuilder.buildCreateWithPhotosArgs(input),
    );
    return mapPapanisasiRowToRecord(row);
  }

  async findById(id: string): Promise<PapanisasiRequestRecord | null> {
    const row = await prisma.papanisasiRequest.findUnique(
      PapanisasiQueryBuilder.buildFindByIdArgs(id),
    );
    return row ? mapPapanisasiRowToRecord(row) : null;
  }

  async paginate(query: NormalizedPapanisasiQuery): Promise<{
    readonly items: readonly PapanisasiRequestRecord[];
    readonly total: number;
  }> {
    const { findManyArgs, countArgs } = PapanisasiQueryBuilder.buildPaginateArgs(query);

    const [rows, total] = await Promise.all([
      prisma.papanisasiRequest.findMany(findManyArgs),
      prisma.papanisasiRequest.count(countArgs),
    ]);

    return {
      items: rows.map(mapPapanisasiRowToRecord),
      total,
    };
  }

  async review(input: ReviewPapanisasiPersistenceInput): Promise<PapanisasiRequestRecord> {
    const row = await prisma.$transaction(async (tx) => {
      const updated = await tx.papanisasiRequest.update(
        PapanisasiQueryBuilder.buildReviewUpdateArgs(input),
      );

      if (input.decision === "DISETUJUI") {
        const upgradedCode = upgradeLtmnuRegistrationTier(updated.mosque.ltmnuCode, "T3");
        if (upgradedCode !== updated.mosque.ltmnuCode) {
          await tx.mosque.update(
            PapanisasiQueryBuilder.buildUpdateMosqueLtmnuCodeArgs(updated.mosqueId, upgradedCode),
          );
          return {
            ...updated,
            mosque: {
              ...updated.mosque,
              ltmnuCode: upgradedCode,
            },
          };
        }
      }

      return updated;
    });

    return mapPapanisasiRowToRecord(row);
  }

  async findPhotoById(id: string): Promise<PapanisasiPhotoRecord | null> {
    const photo = await prisma.papanisasiPhoto.findUnique(
      PapanisasiQueryBuilder.buildFindPhotoByIdArgs(id),
    );
    return photo ? mapPapanisasiPhotoRowToRecord(photo) : null;
  }
}
