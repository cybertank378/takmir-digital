import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import type { Prisma } from "@/libs/prisma";
import { buildPublicMosqueProfileQuery } from "@/modules/portal/domain/builders/PortalQueryBuilder";

export interface PublicMosqueProfileCriteria {
  readonly ltmnuCode: string;
  readonly verificationStatus: VerificationStatus;
  readonly publicationStatus: PublicationStatus;
}

export function buildPublicMosqueProfileCriteria(ltmnuCode: string): PublicMosqueProfileCriteria {
  return {
    ltmnuCode: buildPublicMosqueProfileQuery(ltmnuCode),
    verificationStatus: VerificationStatus.TERVERIFIKASI,
    publicationStatus: PublicationStatus.DISETUJUI,
  };
}

export const PUBLIC_MOSQUE_PROFILE_SELECT = {
  id: true,
  ltmnuCode: true,
  name: true,
  popularName: true,
  type: true,
  foundedYear: true,
  simasRegistered: true,
  simasNumber: true,
  shortDescription: true,
  districtCode: true,
  subDistrictCode: true,
  fullAddress: true,
  postalCode: true,
  googleMapsUrl: true,
  latitude: true,
  longitude: true,
  phone: true,
  email: true,
  founders: true,
  history: true,
  landStatus: true,
  landAreaSqm: true,
  buildingStatus: true,
  keNuanIdentity: true,
  fiqhMadzhab: true,
  aqidahGuideline: true,
  tasawufReference: true,
  typology: true,
  capacity: true,
  completionPercentage: true,
  verifiedAt: true,
  publishedAt: true,
  district: { select: { name: true } },
  subDistrict: { select: { name: true } },
  documents: {
    where: {
      OR: [{ isPublic: true }, { category: { in: ["FOTO_UTAMA", "LOGO_MASJID"] } }],
    },
    select: {
      id: true,
      category: true,
      fileName: true,
      mimeType: true,
    },
    orderBy: { createdAt: "desc" as const },
  },
  socialMediaAccounts: {
    select: {
      id: true,
      platform: true,
      handleOrUrl: true,
    },
    orderBy: { platform: "asc" as const },
  },
  facilities: {
    where: { deletedAt: null },
    select: {
      id: true,
      category: true,
      name: true,
      unit: true,
      qty: true,
      condition: true,
    },
    orderBy: [{ category: "asc" as const }, { name: "asc" as const }],
  },
  takmirPositions: {
    where: {
      isActive: true,
      takmir: { deletedAt: null },
    },
    select: {
      id: true,
      primaryRole: true,
      bidang: true,
      servicePeriod: true,
      takmir: {
        select: {
          fullName: true,
        },
      },
    },
    orderBy: { primaryRole: "asc" as const },
  },
  activityAssessments: {
    where: { answer: true },
    select: {
      sectionCode: true,
      questionCode: true,
      answer: true,
      notes: true,
    },
    orderBy: [{ sectionCode: "asc" as const }, { questionCode: "asc" as const }],
  },
} satisfies Prisma.MosqueSelect;

export type PublicMosqueProfileRow = Prisma.MosqueGetPayload<{
  select: typeof PUBLIC_MOSQUE_PROFILE_SELECT;
}>;

export const PUBLIC_DOCUMENT_SELECT = {
  id: true,
  storageKey: true,
  fileName: true,
  mimeType: true,
} as const satisfies Prisma.MosqueDocumentSelect;

export type PublicMosqueDocumentRow = Prisma.MosqueDocumentGetPayload<{
  select: typeof PUBLIC_DOCUMENT_SELECT;
}>;

export function buildFindPublishedMosqueByCodeArgs(ltmnuCode: string) {
  const criteria = buildPublicMosqueProfileCriteria(ltmnuCode);
  return {
    where: {
      ltmnuCode: criteria.ltmnuCode,
      verificationStatus: criteria.verificationStatus,
      publicationStatus: criteria.publicationStatus,
    },
    select: PUBLIC_MOSQUE_PROFILE_SELECT,
  } satisfies Prisma.MosqueFindFirstArgs;
}

export function buildFindPublishedDocumentByIdArgs(id: string) {
  return {
    where: {
      id,
      OR: [{ isPublic: true }, { category: { in: ["FOTO_UTAMA", "LOGO_MASJID"] } }],
      mosque: {
        verificationStatus: VerificationStatus.TERVERIFIKASI,
        publicationStatus: PublicationStatus.DISETUJUI,
      },
    },
    select: PUBLIC_DOCUMENT_SELECT,
  } satisfies Prisma.MosqueDocumentFindFirstArgs;
}
