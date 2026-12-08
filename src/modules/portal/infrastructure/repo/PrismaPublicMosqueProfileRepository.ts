import type { Prisma, PrismaClient } from "@prisma/client";
import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import { prisma as defaultPrisma } from "@/libs/prisma";
import { buildPublicMosqueProfileCriteria } from "@/modules/portal/domain/builders/PublicMosqueProfileQueryBuilder";
import type {
    PublicDocumentRecord,
    PublicMosqueProfileRepositoryPort,
} from "@/modules/portal/domain/interfaces/PublicMosqueProfileRepositoryPort";
import type { PublicMosqueRawRecord } from "@/modules/portal/domain/types/PublicMosqueProfileTypes";

const PUBLIC_MOSQUE_PROFILE_SELECT = {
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
            OR: [
                { isPublic: true },
                { category: { in: ["FOTO_UTAMA", "LOGO_MASJID"] } },
            ],
        },
        select: {
            id: true,
            category: true,
            fileName: true,
            mimeType: true,
        },
        orderBy: { createdAt: "desc" },
    },
    socialMediaAccounts: {
        select: {
            id: true,
            platform: true,
            handleOrUrl: true,
        },
        orderBy: { platform: "asc" },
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
        orderBy: [{ category: "asc" }, { name: "asc" }],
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
        orderBy: { primaryRole: "asc" },
    },
    activityAssessments: {
        where: { answer: true },
        select: {
            sectionCode: true,
            questionCode: true,
            answer: true,
            notes: true,
        },
        orderBy: [{ sectionCode: "asc" }, { questionCode: "asc" }],
    },
} satisfies Prisma.MosqueSelect;

type PublicMosqueProfileRow = Prisma.MosqueGetPayload<{
    select: typeof PUBLIC_MOSQUE_PROFILE_SELECT;
}>;

export class PrismaPublicMosqueProfileRepository
    implements PublicMosqueProfileRepositoryPort {
    constructor(private readonly prisma: PrismaClient = defaultPrisma) { }

    async findPublishedByCode(
        ltmnuCode: string,
    ): Promise<PublicMosqueRawRecord | null> {
        const criteria = buildPublicMosqueProfileCriteria(ltmnuCode);

        const row = await this.prisma.mosque.findFirst({
            where: {
                ltmnuCode: criteria.ltmnuCode,
                verificationStatus: criteria.verificationStatus,
                publicationStatus: criteria.publicationStatus,
            },
            select: PUBLIC_MOSQUE_PROFILE_SELECT,
        });

        if (!row) {
            return null;
        }

        return this.mapRowToProfileRecord(row);
    }

    async findPublishedDocumentById(
        id: string,
    ): Promise<PublicDocumentRecord | null> {
        const doc = await this.prisma.mosqueDocument.findFirst({
            where: {
                id,
                OR: [
                    { isPublic: true },
                    { category: { in: ["FOTO_UTAMA", "LOGO_MASJID"] } },
                ],
                mosque: {
                    verificationStatus: VerificationStatus.TERVERIFIKASI,
                    publicationStatus: PublicationStatus.DISETUJUI,
                },
            },
            select: {
                id: true,
                storageKey: true,
                fileName: true,
                mimeType: true,
            },
        });

        if (!doc) {
            return null;
        }

        return {
            id: doc.id,
            storageKey: doc.storageKey,
            fileName: doc.fileName,
            mimeType: doc.mimeType,
        };
    }

    private mapRowToProfileRecord(
        row: PublicMosqueProfileRow,
    ): PublicMosqueRawRecord {
        return {
            id: row.id,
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
            keNuanIdentity: row.keNuanIdentity,
            fiqhMadzhab: row.fiqhMadzhab,
            aqidahGuideline: row.aqidahGuideline,
            tasawufReference: row.tasawufReference,
            typology: row.typology,
            capacity: row.capacity,
            completionPercentage: row.completionPercentage,
            verifiedAt: row.verifiedAt,
            publishedAt: row.publishedAt,
            documents: row.documents,
            socialMediaAccounts: row.socialMediaAccounts,
            facilities: row.facilities,
            takmirs: row.takmirPositions.map((tp) => ({
                id: tp.id,
                fullName: tp.takmir.fullName,
                primaryRole: tp.primaryRole,
                bidang: tp.bidang,
                servicePeriod: tp.servicePeriod,
            })),
            activities: row.activityAssessments,
        };
    }
}