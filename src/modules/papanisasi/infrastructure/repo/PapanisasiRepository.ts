import { prisma } from "@/libs/prisma";
import { upgradeLtmnuRegistrationTier } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";
import {
  buildCreatePapanisasiWithPhotosArgs,
  buildFindMosquePapanisasiEligibilityArgs,
  buildFindPapanisasiByIdArgs,
  buildFindPapanisasiPhotoByIdArgs,
  buildHasActivePapanisasiRequestArgs,
  buildPaginatePapanisasisArgs,
  buildReviewPapanisasiUpdateArgs,
  buildUpdateMosqueLtmnuCodeArgs,
} from "@/modules/papanisasi/domain/builders/PapanisasiQueryBuilder";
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
      buildFindMosquePapanisasiEligibilityArgs(mosqueId),
    );
    if (!mosque) return null;
    return {
      ...mosque,
      ltmnuCode: mosque.ltmnuCode ?? "",
    };
  }

  async hasActiveRequestForMosque(mosqueId: string): Promise<boolean> {
    const count = await prisma.papanisasiRequest.count(
      buildHasActivePapanisasiRequestArgs(mosqueId),
    );
    return count > 0;
  }

  async createWithPhotos(
    input: CreatePapanisasiPersistenceInput,
  ): Promise<PapanisasiRequestRecord> {
    const row = await prisma.papanisasiRequest.create(buildCreatePapanisasiWithPhotosArgs(input));
    return mapPapanisasiRowToRecord(row);
  }

  async findById(id: string): Promise<PapanisasiRequestRecord | null> {
    const row = await prisma.papanisasiRequest.findUnique(buildFindPapanisasiByIdArgs(id));
    return row ? mapPapanisasiRowToRecord(row) : null;
  }

  async paginate(query: NormalizedPapanisasiQuery): Promise<{
    readonly items: readonly PapanisasiRequestRecord[];
    readonly total: number;
  }> {
    const { findManyArgs, countArgs } = buildPaginatePapanisasisArgs(query);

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
      const updated = await tx.papanisasiRequest.update(buildReviewPapanisasiUpdateArgs(input));

      if (input.decision === "DISETUJUI") {
        const upgradedCode = upgradeLtmnuRegistrationTier(updated.mosque.ltmnuCode, "T3");
        if (upgradedCode !== updated.mosque.ltmnuCode) {
          await tx.mosque.update(buildUpdateMosqueLtmnuCodeArgs(updated.mosqueId, upgradedCode));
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
    const photo = await prisma.papanisasiPhoto.findUnique(buildFindPapanisasiPhotoByIdArgs(id));
    return photo ? mapPapanisasiPhotoRowToRecord(photo) : null;
  }
}
