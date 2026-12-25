import { AccountStatus } from "@/libs/enums";
import type {
  MosqueAdminSummaryRow,
  MosqueDashboardSummaryRow,
  MosqueDetailRow,
  MosqueVersionHistoryRow,
  PendingRegistrationRow,
} from "@/modules/mosques/domain/builders/MosqueQueryBuilder";
import { MosqueEntity } from "@/modules/mosques/domain/entities/MosqueEntity";
import type {
  AdminMosqueSummaryDTO,
  MosqueVersionHistoryRawRecord,
  PaginatedRegistrationsDTO,
  PendingRegistrationDTO,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type {
  DomainDocumentCategory,
  MosqueDocumentDTO,
  MosqueProfileDTO,
  PengurusDashboardDTO,
} from "@/modules/mosques/domain/types/MosqueTypes";

export interface RegistrationStatusGroupRow {
  readonly status: AccountStatus;
  readonly _count: { readonly _all: number };
}

export function toMosqueProfileDTO(entity: MosqueEntity): MosqueProfileDTO {
  return entity.toProfileDTO();
}

export function mapMosqueDetailRowToEntity(row: MosqueDetailRow): MosqueEntity {
  const strukturNu = row.keNuanItems.filter((i) => i.category === "STRUKTUR_NU").map((i) => i.name);
  const amaliahAswaja = row.keNuanItems
    .filter((i) => i.category === "AMALIAH_ASWAJA")
    .map((i) => i.name);
  const tradisiKegiatan = row.keNuanItems
    .filter((i) => i.category === "TRADISI_KEGIATAN")
    .map((i) => i.name);

  const karakteristikLingkungan = row.characteristics
    .filter((c) => c.category === "KARAKTERISTIK_LINGKUNGAN")
    .map((c) => c.name);
  const fungsiUtama = row.characteristics
    .filter((c) => c.category === "FUNGSI_UTAMA")
    .map((c) => c.name);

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

export function mapDashboardSummaryRowsToDTO(params: {
  readonly mosque: MosqueDashboardSummaryRow;
  readonly takmirCount: number;
  readonly facilityCount: number;
  readonly activityAnsweredCount: number;
  readonly recentLogs: readonly {
    readonly id: string;
    readonly action: string;
    readonly createdAt: Date;
  }[];
}): PengurusDashboardDTO {
  const { mosque, takmirCount, facilityCount, activityAnsweredCount, recentLogs } = params;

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
    recentActivities: [...recentLogs],
  };
}

export function mapAdminMosqueRowToSummaryDTO(row: MosqueAdminSummaryRow): AdminMosqueSummaryDTO {
  return {
    id: row.id,
    ltmnuCode: row.ltmnuCode,
    name: row.name,
    type: row.type,
    districtName: row.district.name,
    subDistrictName: row.subDistrict.name,
    fullAddress: row.fullAddress,
    foundedYear: row.foundedYear,
    landStatus: row.landStatus,
    verifiedAt: row.verifiedAt,
    keNuanIdentity: row.keNuanIdentity,
    typology: row.typology,
    latitude: row.latitude,
    longitude: row.longitude,
    capacity: row.capacity,
    phone: row.phone,
    email: row.email,
    fiqhMadzhab: row.fiqhMadzhab,
    aqidahGuideline: row.aqidahGuideline,
    tasawufReference: row.tasawufReference,
    buildingStatus: row.buildingStatus,
    history: row.history,
    documentCount: row._count.documents,
    createdAt: row.createdAt,
    completionPercentage: row.completionPercentage,
    verificationStatus: row.verificationStatus,
    publicationStatus: row.publicationStatus,
    version: row.version,
    updatedAt: row.updatedAt,
  };
}

export function mapVersionHistoryRowToRecord(
  row: MosqueVersionHistoryRow,
): MosqueVersionHistoryRawRecord {
  return {
    id: row.id,
    version: row.version,
    changedByName: row.changedBy.name,
    reason: row.reason,
    oldData: (row.oldData as Record<string, unknown>) ?? {},
    newData: (row.newData as Record<string, unknown>) ?? {},
    createdAt: row.createdAt,
  };
}

export function mapPendingRegistrationRowToDTO(
  row: PendingRegistrationRow,
): PendingRegistrationDTO {
  return {
    userId: row.id,
    name: row.name,
    email: row.email,
    username: row.username,
    phone: row.phone,
    status: row.status,
    createdAt: row.createdAt,
    mosque: row.mosque
      ? {
          id: row.mosque.id,
          ltmnuCode: row.mosque.ltmnuCode,
          name: row.mosque.name,
          type: row.mosque.type,
          districtName: row.mosque.district.name,
          subDistrictName: row.mosque.subDistrict.name,
          fullAddress: row.mosque.fullAddress,
        }
      : null,
  };
}

export function mapPaginatedRegistrationsToDTO(params: {
  readonly rows: readonly PendingRegistrationRow[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
  readonly grouped: readonly RegistrationStatusGroupRow[];
}): PaginatedRegistrationsDTO {
  let statsTotal = 0;
  let waiting = 0;
  let active = 0;
  let rejected = 0;

  for (const g of params.grouped) {
    const count = g._count._all;
    statsTotal += count;
    if (g.status === AccountStatus.MENUNGGU_PERSETUJUAN) waiting += count;
    if (g.status === AccountStatus.AKTIF) active += count;
    if (g.status === AccountStatus.DITOLAK) rejected += count;
  }

  return {
    items: params.rows.map(mapPendingRegistrationRowToDTO),
    total: params.total,
    page: params.page,
    pageSize: params.pageSize,
    totalPages: Math.max(1, Math.ceil(params.total / params.pageSize)),
    stats: {
      total: statsTotal,
      waiting,
      active,
      rejected,
    },
  };
}
