import type { Prisma, PrismaClient } from "@prisma/client";
import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import { MosqueEntity } from "@/modules/mosques/domain/entities/MosqueEntity";
import type {
  AddMosqueDocumentInput,
  MosqueDocumentStorageRecord,
  MosqueRepositoryPort,
  SaveProfileVersionInput,
} from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import type {
  DomainDocumentCategory,
  DomainVerificationStatus,
  MosqueDocumentDTO,
  PengurusDashboardDTO,
} from "@/modules/mosques/domain/types/MosqueTypes";

export class PrismaMosqueRepository implements MosqueRepositoryPort {
  constructor(private readonly db: PrismaClient = prisma) { }

  async findMosqueBasicIdentity(mosqueId: string): Promise<{
    readonly name: string;
    readonly ltmnuCode: string;
    readonly verificationStatus: VerificationStatus;
    readonly publicationStatus: PublicationStatus;
  } | null> {
    return this.db.mosque.findUnique({
      where: { id: mosqueId },
      select: {
        name: true,
        ltmnuCode: true,
        verificationStatus: true,
        publicationStatus: true,
      },
    });
  }

  async findById(mosqueId: string): Promise<MosqueEntity | null> {
    const row = await this.db.mosque.findUnique({
      where: { id: mosqueId },
      include: {
        district: { select: { name: true } },
        subDistrict: { select: { name: true } },
        keNuanItems: { select: { category: true, name: true } },
        characteristics: { select: { category: true, name: true } },
        documents: {
          select: {
            id: true,
            mosqueId: true,
            category: true,
            fileName: true,
            mimeType: true,
            sizeBytes: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
        socialMediaAccounts: {
          select: { platform: true, handleOrUrl: true },
        },
      },
    });

    if (!row) {
      return null;
    }

    const strukturNu = row.keNuanItems
      .filter(
        (i: { readonly category: string; readonly name: string }) => i.category === "STRUKTUR_NU",
      )
      .map((i: { readonly category: string; readonly name: string }) => i.name);
    const amaliahAswaja = row.keNuanItems
      .filter(
        (i: { readonly category: string; readonly name: string }) =>
          i.category === "AMALIAH_ASWAJA",
      )
      .map((i: { readonly category: string; readonly name: string }) => i.name);
    const tradisiKegiatan = row.keNuanItems
      .filter(
        (i: { readonly category: string; readonly name: string }) =>
          i.category === "TRADISI_KEGIATAN",
      )
      .map((i: { readonly category: string; readonly name: string }) => i.name);

    const karakteristikLingkungan = row.characteristics
      .filter(
        (c: { readonly category: string; readonly name: string }) =>
          c.category === "KARAKTERISTIK_LINGKUNGAN",
      )
      .map((c: { readonly category: string; readonly name: string }) => c.name);
    const fungsiUtama = row.characteristics
      .filter(
        (c: { readonly category: string; readonly name: string }) => c.category === "FUNGSI_UTAMA",
      )
      .map((c: { readonly category: string; readonly name: string }) => c.name);

    const documents: MosqueDocumentDTO[] = row.documents.map((doc) => ({
      ...doc,
      category: doc.category as DomainDocumentCategory,
    }));

    return MosqueEntity.reconstitute(row.id, {
      ltmnuCode: row.ltmnuCode,
      name: row.name,
      popularName: row.popularName,
      type: row.type,
      foundedYear: row.foundedYear,
      simasRegistered: row.simasRegistered,
      simasNumber: row.simasNumber,
      shortDescription: row.shortDescription,
      districtCode: row.districtCode,
      districtName: row.district.name,
      subDistrictCode: row.subDistrictCode,
      subDistrictName: row.subDistrict.name,
      fullAddress: row.fullAddress,
      postalCode: row.postalCode,
      googleMapsUrl: row.googleMapsUrl,
      latitude: row.latitude,
      longitude: row.longitude,
      phone: row.phone,
      email: row.email,
      founders: row.founders,
      history: row.history,
      landStatus: row.landStatus,
      landAreaSqm: row.landAreaSqm,
      buildingStatus: row.buildingStatus,
      aiwCertificateNumber: row.aiwCertificateNumber,
      keNuanIdentity: row.keNuanIdentity,
      fiqhMadzhab: row.fiqhMadzhab,
      aqidahGuideline: row.aqidahGuideline,
      tasawufReference: row.tasawufReference,
      strukturNu,
      amaliahAswaja,
      tradisiKegiatan,
      typology: row.typology,
      capacity: row.capacity,
      karakteristikLingkungan,
      fungsiUtama,
      documents,
      socialMedia: row.socialMediaAccounts,
      completionPercentage: row.completionPercentage,
      dataCompletionStatus: row.dataCompletionStatus,
      verificationStatus: row.verificationStatus,
      publicationStatus: row.publicationStatus,
      version: row.version,
      submittedAt: row.submittedAt,
      verifiedAt: row.verifiedAt,
    });
  }

  async getDashboardSummary(mosqueId: string): Promise<PengurusDashboardDTO | null> {
    const [mosque, takmirCount, facilityCount, activityAnsweredCount, recentLogs] =
      await Promise.all([
        this.db.mosque.findUnique({
          where: { id: mosqueId },
          select: {
            id: true,
            name: true,
            ltmnuCode: true,
            simasNumber: true,
            fullAddress: true,
            type: true,
            completionPercentage: true,
            dataCompletionStatus: true,
            verificationStatus: true,
            publicationStatus: true,
            district: { select: { name: true } },
            subDistrict: { select: { name: true } },
            documents: {
              where: {
                category: { in: ["LOGO_MASJID", "FOTO_UTAMA"] },
              },
              select: { id: true, category: true },
              orderBy: { createdAt: "desc" },
            },
          },
        }),
        this.db.takmir.count({ where: { mosqueId, deletedAt: null } }),
        this.db.mosqueFacility.count({
          where: { mosqueId, qty: { gt: 0 }, deletedAt: null },
        }),
        this.db.mosqueActivityAssessment.count({ where: { mosqueId } }),
        this.db.auditLog.findMany({
          where: { mosqueId },
          select: { id: true, action: true, createdAt: true },
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
      ]);

    if (!mosque) {
      return null;
    }

    const avatarDoc =
      mosque.documents.find((doc) => doc.category === "LOGO_MASJID") ??
      mosque.documents.find((doc) => doc.category === "FOTO_UTAMA") ??
      null;

    return {
      mosqueId: mosque.id,
      mosqueName: mosque.name,
      avatarUrl: avatarDoc ? `/api/files/${encodeURIComponent(avatarDoc.id)}` : null,
      ltmnuCode: mosque.ltmnuCode,
      simasNumber: mosque.simasNumber,
      districtName: mosque.district.name,
      subDistrictName: mosque.subDistrict.name,
      fullAddress: mosque.fullAddress,
      type: mosque.type,
      completionPercentage: mosque.completionPercentage,
      dataCompletionStatus: mosque.dataCompletionStatus,
      verificationStatus: mosque.verificationStatus,
      publicationStatus: mosque.publicationStatus,
      counts: {
        profileCompletion: mosque.completionPercentage,
        takmirCount,
        facilityCount,
        activityAnsweredCount,
      },
      recentActivities: recentLogs,
    };
  }

  async saveProfileWithVersionHistory(input: SaveProfileVersionInput): Promise<MosqueEntity> {
    const dto = input.mosque.toProfileDTO();

    await this.db.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.mosque.update({
        where: { id: dto.id },
        data: {
          name: dto.name,
          popularName: dto.popularName,
          type: dto.type,
          foundedYear: dto.foundedYear,
          simasRegistered: dto.simasRegistered,
          simasNumber: dto.simasNumber,
          shortDescription: dto.shortDescription,
          districtCode: dto.districtCode,
          subDistrictCode: dto.subDistrictCode,
          fullAddress: dto.fullAddress,
          postalCode: dto.postalCode,
          googleMapsUrl: dto.googleMapsUrl,
          latitude: dto.latitude,
          longitude: dto.longitude,
          phone: dto.phone,
          email: dto.email,
          founders: dto.founders,
          history: dto.history,
          landStatus: dto.landStatus,
          landAreaSqm: dto.landAreaSqm,
          buildingStatus: dto.buildingStatus,
          aiwCertificateNumber: dto.aiwCertificateNumber,
          keNuanIdentity: dto.keNuanIdentity,
          fiqhMadzhab: dto.fiqhMadzhab,
          aqidahGuideline: dto.aqidahGuideline,
          tasawufReference: dto.tasawufReference,
          typology: dto.typology,
          capacity: dto.capacity,
          completionPercentage: dto.completionPercentage,
          dataCompletionStatus: dto.dataCompletionStatus,
          verificationStatus: dto.verificationStatus,
          version: dto.version,
        },
      });

      // Sync Ke-NU-an items
      await tx.mosqueKeNuanItem.deleteMany({ where: { mosqueId: dto.id } });
      const keNuanRows = [
        ...dto.strukturNu.map((name) => ({
          mosqueId: dto.id,
          category: "STRUKTUR_NU",
          name,
        })),
        ...dto.amaliahAswaja.map((name) => ({
          mosqueId: dto.id,
          category: "AMALIAH_ASWAJA",
          name,
        })),
        ...dto.tradisiKegiatan.map((name) => ({
          mosqueId: dto.id,
          category: "TRADISI_KEGIATAN",
          name,
        })),
      ];
      if (keNuanRows.length > 0) {
        await tx.mosqueKeNuanItem.createMany({ data: keNuanRows });
      }

      // Sync Characteristics
      await tx.mosqueCharacteristic.deleteMany({
        where: { mosqueId: dto.id },
      });
      const charRows = [
        ...dto.karakteristikLingkungan.map((name) => ({
          mosqueId: dto.id,
          category: "KARAKTERISTIK_LINGKUNGAN",
          name,
        })),
        ...dto.fungsiUtama.map((name) => ({
          mosqueId: dto.id,
          category: "FUNGSI_UTAMA",
          name,
        })),
      ];
      if (charRows.length > 0) {
        await tx.mosqueCharacteristic.createMany({ data: charRows });
      }

      // Sync Social Media
      await tx.mosqueSocialMedia.deleteMany({ where: { mosqueId: dto.id } });
      if (dto.socialMedia.length > 0) {
        await tx.mosqueSocialMedia.createMany({
          data: dto.socialMedia.map((s) => ({
            mosqueId: dto.id,
            platform: s.platform,
            handleOrUrl: s.handleOrUrl,
          })),
        });
      }

      // Record Version History snapshot
      await tx.mosqueVersionHistory.create({
        data: {
          mosqueId: dto.id,
          version: dto.version,
          changedById: input.changedById,
          reason: input.reason,
          oldData: input.oldData as Prisma.InputJsonValue,
          newData: input.newData as Prisma.InputJsonValue,
        },
      });
    });

    const refreshed = await this.findById(dto.id);
    if (!refreshed) {
      throw new Error("Failed to reload mosque after profile save");
    }
    return refreshed;
  }

  async addDocument(input: AddMosqueDocumentInput): Promise<MosqueDocumentDTO> {
    const row = await this.db.$transaction(async (tx: Prisma.TransactionClient) => {
      // Hapus dokumen lama pada kategori yang sama agar tergantikan dengan yang baru
      await tx.mosqueDocument.deleteMany({
        where: {
          mosqueId: input.mosqueId,
          category: input.category,
        },
      });

      return tx.mosqueDocument.create({
        data: {
          mosqueId: input.mosqueId,
          category: input.category,
          fileName: input.fileName,
          storageKey: input.storageKey,
          mimeType: input.mimeType,
          sizeBytes: input.sizeBytes,
          isPublic: input.isPublic,
        },
        select: {
          id: true,
          mosqueId: true,
          category: true,
          fileName: true,
          mimeType: true,
          sizeBytes: true,
          createdAt: true,
        },
      });
    });

    return {
      ...row,
      category: row.category as DomainDocumentCategory,
    };
  }

  async findDocumentById(documentId: string): Promise<MosqueDocumentStorageRecord | null> {
    const row = await this.db.mosqueDocument.findUnique({
      where: { id: documentId },
      select: {
        id: true,
        mosqueId: true,
        category: true,
        fileName: true,
        storageKey: true,
        mimeType: true,
        sizeBytes: true,
        isPublic: true,
        createdAt: true,
      },
    });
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
    await this.db.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.mosque.update({
        where: { id: input.mosqueId },
        data: {
          verificationStatus: VerificationStatus.DIAJUKAN,
          submittedAt: new Date(),
        },
      });

      await tx.verificationLog.create({
        data: {
          mosqueId: input.mosqueId,
          fromStatus: input.fromStatus,
          toStatus: VerificationStatus.DIAJUKAN,
          notes: input.notes,
        },
      });
    });
  }

  async requestPublication(input: {
    readonly mosqueId: string;
    readonly actorId: string;
  }): Promise<void> {
    await this.db.mosque.update({
      where: { id: input.mosqueId },
      data: {
        publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
      },
    });
  }
}