import { AccountStatus, PublicationStatus, UserRole, VerificationStatus } from "@/libs/enums";
import type { Prisma } from "@/libs/prisma";
import type { SaveProfileVersionInput } from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import type {
  AdminMosqueListFilters,
  AtomicAuditInput,
  RegistrationListFilters,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { PublicationDecision } from "@/modules/mosques/domain/policies/PublicationPolicy";
import type {
  DomainDocumentCategory,
  DomainVerificationStatus,
} from "@/modules/mosques/domain/types/MosqueTypes";

export function buildMosqueAdminQuery(
  filters: AdminMosqueListFilters = {},
): AdminMosqueListFilters {
  return {
    search: filters.search?.trim() || undefined,
    districtCode: filters.districtCode?.trim() || undefined,
    verificationStatus: filters.verificationStatus,
    publicationStatus: filters.publicationStatus,
  };
}

export const MOSQUE_DETAIL_INCLUDE = {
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
    orderBy: { createdAt: "desc" as const },
  },
  socialMediaAccounts: {
    select: { platform: true, handleOrUrl: true },
  },
} as const satisfies Prisma.MosqueInclude;

export type MosqueDetailRow = Prisma.MosqueGetPayload<{
  include: typeof MOSQUE_DETAIL_INCLUDE;
}>;

export const MOSQUE_DASHBOARD_SUMMARY_SELECT = {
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
    orderBy: { createdAt: "desc" as const },
  },
} as const satisfies Prisma.MosqueSelect;

export type MosqueDashboardSummaryRow = Prisma.MosqueGetPayload<{
  select: typeof MOSQUE_DASHBOARD_SUMMARY_SELECT;
}>;

export const MOSQUE_ADMIN_SUMMARY_SELECT = {
  id: true,
  ltmnuCode: true,
  name: true,
  type: true,
  fullAddress: true,
  foundedYear: true,
  landStatus: true,
  verifiedAt: true,
  keNuanIdentity: true,
  typology: true,
  latitude: true,
  longitude: true,
  capacity: true,
  phone: true,
  email: true,
  fiqhMadzhab: true,
  aqidahGuideline: true,
  tasawufReference: true,
  buildingStatus: true,
  history: true,
  createdAt: true,
  completionPercentage: true,
  verificationStatus: true,
  publicationStatus: true,
  version: true,
  updatedAt: true,
  district: { select: { name: true } },
  subDistrict: { select: { name: true } },
  _count: { select: { documents: true } },
} as const satisfies Prisma.MosqueSelect;

export type MosqueAdminSummaryRow = Prisma.MosqueGetPayload<{
  select: typeof MOSQUE_ADMIN_SUMMARY_SELECT;
}>;

export const MOSQUE_VERSION_HISTORY_INCLUDE = {
  changedBy: { select: { name: true } },
} as const satisfies Prisma.MosqueVersionHistoryInclude;

export type MosqueVersionHistoryRow = Prisma.MosqueVersionHistoryGetPayload<{
  include: typeof MOSQUE_VERSION_HISTORY_INCLUDE;
}>;

export const PENDING_REGISTRATION_SELECT = {
  id: true,
  name: true,
  email: true,
  username: true,
  phone: true,
  status: true,
  createdAt: true,
  mosque: {
    select: {
      id: true,
      ltmnuCode: true,
      name: true,
      type: true,
      fullAddress: true,
      district: { select: { name: true } },
      subDistrict: { select: { name: true } },
    },
  },
} as const satisfies Prisma.UserSelect;

export type PendingRegistrationRow = Prisma.UserGetPayload<{
  select: typeof PENDING_REGISTRATION_SELECT;
}>;

export function buildFindMosqueBasicIdentityArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
    select: {
      name: true,
      ltmnuCode: true,
      verificationStatus: true,
      publicationStatus: true,
    },
  } satisfies Prisma.MosqueFindUniqueArgs;
}

export function buildFindMosqueByIdArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
    include: MOSQUE_DETAIL_INCLUDE,
  } satisfies Prisma.MosqueFindUniqueArgs;
}

export function buildDashboardSummaryArgs(mosqueId: string) {
  return {
    mosqueArgs: {
      where: { id: mosqueId },
      select: MOSQUE_DASHBOARD_SUMMARY_SELECT,
    } satisfies Prisma.MosqueFindUniqueArgs,
    takmirCountArgs: { where: { mosqueId, deletedAt: null } } satisfies Prisma.TakmirCountArgs,
    facilityCountArgs: {
      where: { mosqueId, qty: { gt: 0 }, deletedAt: null },
    } satisfies Prisma.MosqueFacilityCountArgs,
    activityCountArgs: { where: { mosqueId } } satisfies Prisma.MosqueActivityAssessmentCountArgs,
    auditLogsArgs: {
      where: { mosqueId },
      select: { id: true, action: true, createdAt: true },
      orderBy: { createdAt: "desc" as const },
      take: 5,
    } satisfies Prisma.AuditLogFindManyArgs,
  };
}

export function buildSaveProfileUpdateArgs(
  dto: ReturnType<SaveProfileVersionInput["mosque"]["toProfileDTO"]>,
) {
  return {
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
  } satisfies Prisma.MosqueUpdateArgs;
}

export function buildSaveProfileChildSyncArgs(input: SaveProfileVersionInput) {
  const dto = input.mosque.toProfileDTO();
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

  return {
    deleteKeNuanArgs: {
      where: { mosqueId: dto.id },
    } satisfies Prisma.MosqueKeNuanItemDeleteManyArgs,
    createKeNuanArgs:
      keNuanRows.length > 0
        ? ({ data: keNuanRows } satisfies Prisma.MosqueKeNuanItemCreateManyArgs)
        : null,
    deleteCharacteristicsArgs: {
      where: { mosqueId: dto.id },
    } satisfies Prisma.MosqueCharacteristicDeleteManyArgs,
    createCharacteristicsArgs:
      charRows.length > 0
        ? ({ data: charRows } satisfies Prisma.MosqueCharacteristicCreateManyArgs)
        : null,
    deleteSocialMediaArgs: {
      where: { mosqueId: dto.id },
    } satisfies Prisma.MosqueSocialMediaDeleteManyArgs,
    createSocialMediaArgs:
      dto.socialMedia.length > 0
        ? ({
            data: dto.socialMedia.map((s) => ({
              mosqueId: dto.id,
              platform: s.platform,
              handleOrUrl: s.handleOrUrl,
            })),
          } satisfies Prisma.MosqueSocialMediaCreateManyArgs)
        : null,
    createVersionHistoryArgs: {
      data: {
        mosqueId: dto.id,
        version: dto.version,
        changedById: input.changedById,
        reason: input.reason,
        oldData: input.oldData as Prisma.InputJsonValue,
        newData: input.newData as Prisma.InputJsonValue,
      },
    } satisfies Prisma.MosqueVersionHistoryCreateArgs,
  };
}

export function buildDeleteMosqueDocumentsByCategoryArgs(
  mosqueId: string,
  category: DomainDocumentCategory,
) {
  return {
    where: { mosqueId, category },
  } satisfies Prisma.MosqueDocumentDeleteManyArgs;
}

export function buildCreateMosqueDocumentArgs(input: {
  readonly mosqueId: string;
  readonly category: DomainDocumentCategory;
  readonly fileName: string;
  readonly storageKey: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly isPublic: boolean;
}) {
  return {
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
  } satisfies Prisma.MosqueDocumentCreateArgs;
}

export function buildFindMosqueDocumentByIdArgs(documentId: string) {
  return {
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
  } satisfies Prisma.MosqueDocumentFindUniqueArgs;
}

export function buildSubmitForVerificationArgs(input: {
  readonly mosqueId: string;
  readonly fromStatus: DomainVerificationStatus;
  readonly notes: string;
}) {
  return {
    mosqueUpdateArgs: {
      where: { id: input.mosqueId },
      data: {
        verificationStatus: VerificationStatus.DIAJUKAN,
        submittedAt: new Date(),
      },
    } satisfies Prisma.MosqueUpdateArgs,
    verificationLogCreateArgs: {
      data: {
        mosqueId: input.mosqueId,
        fromStatus: input.fromStatus,
        toStatus: VerificationStatus.DIAJUKAN,
        notes: input.notes,
      },
    } satisfies Prisma.VerificationLogCreateArgs,
  };
}

export function buildRequestPublicationArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
    data: {
      publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
    },
  } satisfies Prisma.MosqueUpdateArgs;
}

export function buildFindMosqueStatusesArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
    select: {
      id: true,
      name: true,
      ltmnuCode: true,
      districtCode: true,
      verificationStatus: true,
      publicationStatus: true,
    },
  } satisfies Prisma.MosqueFindUniqueArgs;
}

export function buildFindMosqueForCodeGenerationArgs(mosqueId: string) {
  return {
    where: { id: mosqueId },
    select: {
      id: true,
      ltmnuCode: true,
      type: true,
      districtCode: true,
      subDistrictCode: true,
    },
  } satisfies Prisma.MosqueFindUniqueArgs;
}

export function buildListIssuedLtmnuCodesArgs() {
  return {
    where: {
      ltmnuCode: { not: null },
    },
    select: {
      ltmnuCode: true,
    },
  } satisfies Prisma.MosqueFindManyArgs;
}

export function buildTransitionVerificationAtomicArgs(input: {
  readonly mosqueId: string;
  readonly fromStatus: DomainVerificationStatus;
  readonly toStatus: DomainVerificationStatus;
  readonly adminId: string | null;
  readonly superAdminId: string | null;
  readonly notes: string;
  readonly auditAction: string;
  readonly audit: AtomicAuditInput;
  readonly ltmnuCode?: string;
}) {
  return {
    mosqueUpdateArgs: {
      where: { id: input.mosqueId },
      data: {
        verificationStatus: input.toStatus,
        ...(input.toStatus === VerificationStatus.TERVERIFIKASI ? { verifiedAt: new Date() } : {}),
        ...(input.ltmnuCode ? { ltmnuCode: input.ltmnuCode } : {}),
      },
    } satisfies Prisma.MosqueUpdateArgs,
    verificationLogArgs: {
      data: {
        mosqueId: input.mosqueId,
        fromStatus: input.fromStatus,
        toStatus: input.toStatus,
        adminId: input.adminId,
        superAdminId: input.superAdminId,
        notes: input.notes,
      },
    } satisfies Prisma.VerificationLogCreateArgs,
    auditLogArgs: {
      data: {
        action: input.auditAction,
        entityType: "Mosque",
        entityId: input.mosqueId,
        userId: input.audit.userId,
        mosqueId: input.mosqueId,
        ipHash: input.audit.ipHash,
        userAgent: input.audit.userAgent,
        metadata: {
          fromStatus: input.fromStatus,
          toStatus: input.toStatus,
          ...(input.ltmnuCode ? { issuedLtmnuCode: input.ltmnuCode } : {}),
        },
      },
    } satisfies Prisma.AuditLogCreateArgs,
  };
}

export function buildDecidePublicationAtomicArgs(input: {
  readonly mosqueId: string;
  readonly decision: PublicationDecision;
  readonly notes: string;
  readonly audit: AtomicAuditInput;
}) {
  return {
    mosqueUpdateArgs: {
      where: { id: input.mosqueId },
      data: {
        publicationStatus: input.decision,
        publishedAt: input.decision === PublicationStatus.DISETUJUI ? new Date() : null,
      },
    } satisfies Prisma.MosqueUpdateArgs,
    decisionAuditArgs: {
      data: {
        action: `MOSQUE_PUBLICATION_${input.decision}`,
        entityType: "Mosque",
        entityId: input.mosqueId,
        userId: input.audit.userId,
        mosqueId: input.mosqueId,
        ipHash: input.audit.ipHash,
        userAgent: input.audit.userAgent,
        metadata: {
          decision: input.decision,
          notes: input.notes,
        },
      },
    } satisfies Prisma.AuditLogCreateArgs,
    qrAuditArgs: {
      data: {
        action: "MOSQUE_QR_STICKER_ISSUED",
        entityType: "Mosque",
        entityId: input.mosqueId,
        userId: input.audit.userId,
        mosqueId: input.mosqueId,
        ipHash: input.audit.ipHash,
        userAgent: input.audit.userAgent,
        metadata: {
          notification:
            "Kartu QR Code dan Sticker Registrasi LTMNU telah diterbitkan dan siap diunduh.",
        },
      },
    } satisfies Prisma.AuditLogCreateArgs,
  };
}

export function buildListMosquesAdminArgs(filters: AdminMosqueListFilters) {
  const search = filters.search?.trim();

  return {
    where: {
      districtCode: filters.districtCode || undefined,
      verificationStatus: filters.verificationStatus || undefined,
      publicationStatus: filters.publicationStatus || undefined,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { ltmnuCode: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    select: MOSQUE_ADMIN_SUMMARY_SELECT,
    orderBy: { updatedAt: "desc" as const },
  } satisfies Prisma.MosqueFindManyArgs;
}

export function buildListVersionHistoriesArgs(mosqueId: string) {
  return {
    where: { mosqueId },
    include: MOSQUE_VERSION_HISTORY_INCLUDE,
    orderBy: { version: "desc" as const },
  } satisfies Prisma.MosqueVersionHistoryFindManyArgs;
}

export function buildListRegistrationsArgs(status?: string) {
  return {
    where: {
      role: UserRole.PENGURUS_MASJID,
      ...(status ? { status: status as AccountStatus } : {}),
    },
    select: PENDING_REGISTRATION_SELECT,
    orderBy: { createdAt: "desc" as const },
  } satisfies Prisma.UserFindManyArgs;
}

export function buildListRegistrationsPaginatedArgs(filters: RegistrationListFilters) {
  const page = Math.max(1, Math.floor(filters.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(filters.pageSize ?? 10)));
  const search = filters.search?.trim();
  const status = filters.status?.trim();
  const districtCode = filters.districtCode?.trim();

  const where: Prisma.UserWhereInput = {
    role: UserRole.PENGURUS_MASJID,
    ...(status && status !== "ALL" ? { status: status as AccountStatus } : {}),
    ...(districtCode ? { mosque: { is: { districtCode } } } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { username: { contains: search, mode: "insensitive" } },
            { mosque: { is: { name: { contains: search, mode: "insensitive" } } } },
            { mosque: { is: { ltmnuCode: { contains: search, mode: "insensitive" } } } },
          ],
        }
      : {}),
  };

  return {
    page,
    pageSize,
    findManyArgs: {
      where,
      select: PENDING_REGISTRATION_SELECT,
      orderBy: { createdAt: "desc" as const },
      skip: (page - 1) * pageSize,
      take: pageSize,
    } satisfies Prisma.UserFindManyArgs,
    countArgs: { where } satisfies Prisma.UserCountArgs,
    groupArgs: {
      by: ["status" as const],
      where: {
        role: UserRole.PENGURUS_MASJID,
        ...(districtCode ? { mosque: { is: { districtCode } } } : {}),
      },
      _count: { _all: true as const },
    },
  };
}

export function buildFindRegistrationDecisionUserArgs(userId: string) {
  return {
    where: { id: userId },
    select: {
      id: true,
      mosqueId: true,
      status: true,
      mosque: { select: { name: true, ltmnuCode: true, districtCode: true } },
    },
  } satisfies Prisma.UserFindUniqueArgs;
}

export function buildDecideRegistrationAccountTxArgs(input: {
  readonly userId: string;
  readonly decision: "AKTIF" | "DITOLAK";
  readonly previousStatus: AccountStatus;
  readonly mosqueId: string | null;
  readonly notes: string;
  readonly audit: AtomicAuditInput;
}) {
  return {
    userUpdateArgs: {
      where: { id: input.userId },
      data: {
        status: input.decision,
        ...(input.decision === AccountStatus.AKTIF
          ? { emailVerifiedAt: new Date() }
          : { sessionVersion: { increment: 1 } }),
      },
      select: { id: true, status: true },
    } satisfies Prisma.UserUpdateArgs,
    auditLogArgs: {
      data: {
        action: `REGISTRATION_ACCOUNT_${input.decision}`,
        entityType: "User",
        entityId: input.userId,
        userId: input.audit.userId,
        mosqueId: input.mosqueId,
        ipHash: input.audit.ipHash,
        userAgent: input.audit.userAgent,
        metadata: {
          previousStatus: input.previousStatus,
          newStatus: input.decision,
          notes: input.notes,
        },
      },
    } satisfies Prisma.AuditLogCreateArgs,
  };
}
