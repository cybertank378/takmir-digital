import type { PublicationStatus, VerificationStatus } from "@/libs/enums";
import { type Prisma, prisma } from "@/libs/prisma";
import {
  buildCreateMosqueDocumentArgs,
  buildDashboardSummaryArgs,
  buildDeleteMosqueDocumentsByCategoryArgs,
  buildFindMosqueBasicIdentityArgs,
  buildFindMosqueByIdArgs,
  buildFindMosqueDocumentByIdArgs,
  buildRequestPublicationArgs,
  buildSaveProfileChildSyncArgs,
  buildSaveProfileUpdateArgs,
  buildSubmitForVerificationArgs,
} from "@/modules/mosques/domain/builders/MosqueQueryBuilder";
import type { MosqueEntity } from "@/modules/mosques/domain/entities/MosqueEntity";
import type {
  AddMosqueDocumentInput,
  MosqueDocumentStorageRecord,
  MosqueRepositoryPort,
  SaveProfileVersionInput,
} from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import {
  mapDashboardSummaryRowsToDTO,
  mapMosqueDetailRowToEntity,
} from "@/modules/mosques/domain/mappers/MosqueMapper";
import type {
  DomainDocumentCategory,
  DomainVerificationStatus,
  MosqueDocumentDTO,
  PengurusDashboardDTO,
} from "@/modules/mosques/domain/types/MosqueTypes";

export class PrismaMosqueRepository implements MosqueRepositoryPort {
  async findMosqueBasicIdentity(mosqueId: string): Promise<{
    readonly name: string;
    readonly ltmnuCode: string | null;
    readonly verificationStatus: VerificationStatus;
    readonly publicationStatus: PublicationStatus;
  } | null> {
    return prisma.mosque.findUnique(buildFindMosqueBasicIdentityArgs(mosqueId));
  }

  async findById(mosqueId: string): Promise<MosqueEntity | null> {
    const row = await prisma.mosque.findUnique(buildFindMosqueByIdArgs(mosqueId));
    return row ? mapMosqueDetailRowToEntity(row) : null;
  }

  async getDashboardSummary(mosqueId: string): Promise<PengurusDashboardDTO | null> {
    const args = buildDashboardSummaryArgs(mosqueId);
    const [mosque, takmirCount, facilityCount, activityAnsweredCount, recentLogs] =
      await Promise.all([
        prisma.mosque.findUnique(args.mosqueArgs),
        prisma.takmir.count(args.takmirCountArgs),
        prisma.mosqueFacility.count(args.facilityCountArgs),
        prisma.mosqueActivityAssessment.count(args.activityCountArgs),
        prisma.auditLog.findMany(args.auditLogsArgs),
      ]);

    if (!mosque) {
      return null;
    }

    return mapDashboardSummaryRowsToDTO({
      mosque,
      takmirCount,
      facilityCount,
      activityAnsweredCount,
      recentLogs,
    });
  }

  async saveProfileWithVersionHistory(input: SaveProfileVersionInput): Promise<MosqueEntity> {
    const dto = input.mosque.toProfileDTO();
    const updateArgs = buildSaveProfileUpdateArgs(dto);
    const syncArgs = buildSaveProfileChildSyncArgs(input);

    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.mosque.update(updateArgs);

      await tx.mosqueKeNuanItem.deleteMany(syncArgs.deleteKeNuanArgs);
      if (syncArgs.createKeNuanArgs) {
        await tx.mosqueKeNuanItem.createMany(syncArgs.createKeNuanArgs);
      }

      await tx.mosqueCharacteristic.deleteMany(syncArgs.deleteCharacteristicsArgs);
      if (syncArgs.createCharacteristicsArgs) {
        await tx.mosqueCharacteristic.createMany(syncArgs.createCharacteristicsArgs);
      }

      await tx.mosqueSocialMedia.deleteMany(syncArgs.deleteSocialMediaArgs);
      if (syncArgs.createSocialMediaArgs) {
        await tx.mosqueSocialMedia.createMany(syncArgs.createSocialMediaArgs);
      }

      await tx.mosqueVersionHistory.create(syncArgs.createVersionHistoryArgs);
    });

    const refreshed = await this.findById(dto.id);
    if (!refreshed) {
      throw new Error("Failed to reload mosque after profile save");
    }
    return refreshed;
  }

  async addDocument(input: AddMosqueDocumentInput): Promise<MosqueDocumentDTO> {
    const row = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Hapus dokumen lama pada kategori yang sama agar tergantikan dengan yang baru
      await tx.mosqueDocument.deleteMany(
        buildDeleteMosqueDocumentsByCategoryArgs(input.mosqueId, input.category),
      );

      return tx.mosqueDocument.create(buildCreateMosqueDocumentArgs(input));
    });

    return {
      ...row,
      category: row.category as DomainDocumentCategory,
    };
  }

  async findDocumentById(documentId: string): Promise<MosqueDocumentStorageRecord | null> {
    const row = await prisma.mosqueDocument.findUnique(buildFindMosqueDocumentByIdArgs(documentId));
    if (!row) {
      return null;
    }
    return {
      ...row,
      category: row.category as DomainDocumentCategory,
    };
  }

  async submitForVerification(input: {
    readonly mosqueId: string;
    readonly fromStatus: DomainVerificationStatus;
    readonly actorId: string;
    readonly notes: string;
  }): Promise<void> {
    const { mosqueUpdateArgs, verificationLogCreateArgs } = buildSubmitForVerificationArgs(input);
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.mosque.update(mosqueUpdateArgs);
      await tx.verificationLog.create(verificationLogCreateArgs);
    });
  }

  async requestPublication(input: {
    readonly mosqueId: string;
    readonly actorId: string;
  }): Promise<void> {
    await prisma.mosque.update(buildRequestPublicationArgs(input.mosqueId));
  }
}
