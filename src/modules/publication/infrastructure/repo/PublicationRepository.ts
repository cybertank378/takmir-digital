import type { Prisma, PrismaClient } from "@prisma/client";
import { PublicationStatus } from "@/libs/enums";
import { prisma as defaultPrisma } from "@/libs/prisma";
import type { NormalizedPublicationQuery } from "@/modules/publication/domain/builders/PublicationQueryBuilder";
import type {
    CreatePublicationPersistenceInput,
    MosquePublicationEligibility,
    PublicationRepositoryPort,
    ReviewPublicationPersistenceInput,
} from "@/modules/publication/domain/interfaces/PublicationInterfaces";
import type {
    PublicationEvidenceRecord,
    PublicationRequestRecord,
} from "@/modules/publication/domain/types/PublicationMetadata";

const PUBLICATION_REQUEST_INCLUDE = {
    mosque: {
        select: {
            id: true,
            name: true,
            ltmnuCode: true,
        },
    },
    submittedBy: {
        select: {
            id: true,
            name: true,
        },
    },
    reviewedBy: {
        select: {
            id: true,
            name: true,
        },
    },
    evidences: {
        orderBy: { sortOrder: "asc" },
    },
} satisfies Prisma.PublicationRequestInclude;

type PublicationRequestRow = Prisma.PublicationRequestGetPayload<{
    include: typeof PUBLICATION_REQUEST_INCLUDE;
}>;

export class PublicationRepository implements PublicationRepositoryPort {
    constructor(private readonly prisma: PrismaClient = defaultPrisma) { }

    async findMosqueEligibility(
        mosqueId: string,
    ): Promise<MosquePublicationEligibility | null> {
        const mosque = await this.prisma.mosque.findUnique({
            where: { id: mosqueId },
            select: {
                id: true,
                verificationStatus: true,
                publicationStatus: true,
            },
        });

        if (!mosque) {
            return null;
        }

        return {
            id: mosque.id,
            verificationStatus: mosque.verificationStatus,
            publicationStatus: mosque.publicationStatus,
        };
    }

    async hasPendingRequestForMosque(mosqueId: string): Promise<boolean> {
        const count = await this.prisma.publicationRequest.count({
            where: {
                mosqueId,
                status: PublicationStatus.MENUNGGU_PERSETUJUAN,
            },
        });
        return count > 0;
    }

    async createWithEvidences(
        input: CreatePublicationPersistenceInput,
    ): Promise<PublicationRequestRecord> {
        const row = await this.prisma.$transaction(async (tx) => {
            const created = await tx.publicationRequest.create({
                data: {
                    mosqueId: input.mosqueId,
                    submittedById: input.submittedById,
                    chronology: input.chronology,
                    status: input.status,
                    submittedAt: input.submittedAt,
                    slaDueAt: input.slaDueAt,
                    evidences: {
                        create: input.evidences.map((ev) => ({
                            storageKey: ev.storageKey,
                            fileName: ev.fileName,
                            mimeType: ev.mimeType,
                            sizeBytes: ev.sizeBytes,
                            sortOrder: ev.sortOrder,
                        })),
                    },
                },
                include: PUBLICATION_REQUEST_INCLUDE,
            });

            await tx.mosque.update({
                where: { id: input.mosqueId },
                data: {
                    publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
                },
            });

            return created;
        });

        return this.mapRowToRecord(row);
    }

    async findById(id: string): Promise<PublicationRequestRecord | null> {
        const row = await this.prisma.publicationRequest.findUnique({
            where: { id },
            include: PUBLICATION_REQUEST_INCLUDE,
        });

        if (!row) {
            return null;
        }

        return this.mapRowToRecord(row);
    }

    async paginate(
        query: NormalizedPublicationQuery,
    ): Promise<{ readonly items: readonly PublicationRequestRecord[]; readonly total: number }> {
        const where: Prisma.PublicationRequestWhereInput = {};

        if (query.submittedById) {
            where.submittedById = query.submittedById;
        }

        if (query.mosqueId) {
            where.mosqueId = query.mosqueId;
        }

        if (query.overdueOnly) {
            where.status = PublicationStatus.MENUNGGU_PERSETUJUAN;
            where.slaDueAt = { lt: new Date() };
        } else if (query.status) {
            where.status = query.status;
        }

        if (query.search) {
            where.OR = [
                { mosque: { name: { contains: query.search, mode: "insensitive" } } },
                { mosque: { ltmnuCode: { contains: query.search, mode: "insensitive" } } },
                { submittedBy: { name: { contains: query.search, mode: "insensitive" } } },
                { chronology: { contains: query.search, mode: "insensitive" } },
            ];
        }

        const [rows, total] = await Promise.all([
            this.prisma.publicationRequest.findMany({
                where,
                include: PUBLICATION_REQUEST_INCLUDE,
                orderBy: [{ submittedAt: "desc" }],
                skip: query.skip,
                take: query.limit,
            }),
            this.prisma.publicationRequest.count({ where }),
        ]);

        return {
            items: rows.map((row) => this.mapRowToRecord(row)),
            total,
        };
    }

    async reviewAndSyncMosque(
        input: ReviewPublicationPersistenceInput,
    ): Promise<PublicationRequestRecord> {
        const row = await this.prisma.$transaction(async (tx) => {
            const updated = await tx.publicationRequest.update({
                where: { id: input.id },
                data: {
                    status: input.decision,
                    reviewedById: input.reviewedById,
                    reviewedAt: input.reviewedAt,
                    reviewNotes: input.reviewNotes,
                },
                include: PUBLICATION_REQUEST_INCLUDE,
            });

            await tx.mosque.update({
                where: { id: input.mosqueId },
                data: {
                    publicationStatus: input.decision,
                    publishedAt:
                        input.decision === PublicationStatus.DISETUJUI
                            ? input.reviewedAt
                            : null,
                },
            });

            return updated;
        });

        return this.mapRowToRecord(row);
    }

    async findEvidenceById(id: string): Promise<PublicationEvidenceRecord | null> {
        const evidence = await this.prisma.publicationEvidence.findUnique({
            where: { id },
        });

        if (!evidence) {
            return null;
        }

        return {
            id: evidence.id,
            publicationRequestId: evidence.publicationRequestId,
            storageKey: evidence.storageKey,
            fileName: evidence.fileName,
            mimeType: evidence.mimeType,
            sizeBytes: evidence.sizeBytes,
            sortOrder: evidence.sortOrder,
            createdAt: evidence.createdAt,
        };
    }

    private mapRowToRecord(row: PublicationRequestRow): PublicationRequestRecord {
        return {
            id: row.id,
            mosqueId: row.mosqueId,
            mosqueName: row.mosque.name,
            mosqueLtmnuCode: row.mosque.ltmnuCode,
            submittedById: row.submittedById,
            submittedByName: row.submittedBy.name,
            chronology: row.chronology,
            status: row.status,
            submittedAt: row.submittedAt,
            slaDueAt: row.slaDueAt,
            reviewedById: row.reviewedById,
            reviewedByName: row.reviewedBy ? row.reviewedBy.name : null,
            reviewedAt: row.reviewedAt,
            reviewNotes: row.reviewNotes,
            evidences: row.evidences.map((ev) => ({
                id: ev.id,
                publicationRequestId: ev.publicationRequestId,
                storageKey: ev.storageKey,
                fileName: ev.fileName,
                mimeType: ev.mimeType,
                sizeBytes: ev.sizeBytes,
                sortOrder: ev.sortOrder,
                createdAt: ev.createdAt,
            })),
        };
    }
}