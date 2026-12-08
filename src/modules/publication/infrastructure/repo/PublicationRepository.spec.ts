import type { PrismaClient } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import { PublicationRepository } from "@/modules/publication/infrastructure/repo/PublicationRepository";

interface MockPrismaDelegates {
    mosque: {
        findUnique: ReturnType<typeof vi.fn>;
        update: ReturnType<typeof vi.fn>;
    };
    publicationRequest: {
        count: ReturnType<typeof vi.fn>;
        create: ReturnType<typeof vi.fn>;
        findUnique: ReturnType<typeof vi.fn>;
        findMany: ReturnType<typeof vi.fn>;
        update: ReturnType<typeof vi.fn>;
    };
    publicationEvidence: {
        findUnique: ReturnType<typeof vi.fn>;
    };
    $transaction: ReturnType<typeof vi.fn>;
}

function createMockPrisma(): MockPrismaDelegates {
    const delegates: MockPrismaDelegates = {
        mosque: {
            findUnique: vi.fn(),
            update: vi.fn(),
        },
        publicationRequest: {
            count: vi.fn(),
            create: vi.fn(),
            findUnique: vi.fn(),
            findMany: vi.fn(),
            update: vi.fn(),
        },
        publicationEvidence: {
            findUnique: vi.fn(),
        },
        $transaction: vi.fn(),
    };

    delegates.$transaction.mockImplementation(
        async (callback: (tx: MockPrismaDelegates) => Promise<unknown>) =>
            callback(delegates),
    );

    return delegates;
}

function buildRawRow(overrides: Record<string, unknown> = {}) {
    const submittedAt = new Date("2026-12-08T10:00:00.000Z");
    const slaDueAt = new Date("2026-12-09T10:00:00.000Z");

    return {
        id: "req-1",
        mosqueId: "mosque-1",
        submittedById: "admin-1",
        chronology:
            "Verifikasi faktual lapangan telah selesai dilaksanakan oleh tim LTMNU.",
        status: PublicationStatus.MENUNGGU_PERSETUJUAN,
        submittedAt,
        slaDueAt,
        reviewedById: null,
        reviewedAt: null,
        reviewNotes: null,
        mosque: {
            id: "mosque-1",
            name: "Masjid Agung Al-Ittihad",
            ltmnuCode: "LTMNU-001",
        },
        submittedBy: {
            id: "admin-1",
            name: "Admin LTMNU",
        },
        reviewedBy: null,
        evidences: [
            {
                id: "ev-1",
                publicationRequestId: "req-1",
                storageKey: "publication-evidences/mosque-1/ev-1.jpg",
                fileName: "bukti-1.jpg",
                mimeType: "image/jpeg",
                sizeBytes: 2048,
                sortOrder: 0,
                createdAt: submittedAt,
            },
        ],
        ...overrides,
    };
}

describe("PublicationRepository", () => {
    let mockPrisma: MockPrismaDelegates;
    let repository: PublicationRepository;

    beforeEach(() => {
        mockPrisma = createMockPrisma();
        repository = new PublicationRepository(
            mockPrisma as unknown as PrismaClient,
        );
    });

    describe("findMosqueEligibility", () => {
        it("mengembalikan status kelayakan masjid jika ditemukan dan null jika tidak ada", async () => {
            // Arrange
            mockPrisma.mosque.findUnique
                .mockResolvedValueOnce({
                    id: "mosque-1",
                    verificationStatus: VerificationStatus.TERVERIFIKASI,
                    publicationStatus: PublicationStatus.BELUM_DIAJUKAN,
                })
                .mockResolvedValueOnce(null);

            // Act
            const found = await repository.findMosqueEligibility("mosque-1");
            const missing = await repository.findMosqueEligibility("mosque-404");

            // Assert
            expect(found).toEqual({
                id: "mosque-1",
                verificationStatus: VerificationStatus.TERVERIFIKASI,
                publicationStatus: PublicationStatus.BELUM_DIAJUKAN,
            });
            expect(missing).toBeNull();
        });
    });

    describe("hasPendingRequestForMosque", () => {
        it("mengembalikan true jika ada pengajuan MENUNGGU_PERSETUJUAN dan false jika tidak ada", async () => {
            // Arrange
            mockPrisma.publicationRequest.count
                .mockResolvedValueOnce(1)
                .mockResolvedValueOnce(0);

            // Act
            const hasPending = await repository.hasPendingRequestForMosque("mosque-1");
            const noPending = await repository.hasPendingRequestForMosque("mosque-2");

            // Assert
            expect(hasPending).toBe(true);
            expect(noPending).toBe(false);
            expect(mockPrisma.publicationRequest.count).toHaveBeenCalledWith({
                where: {
                    mosqueId: "mosque-1",
                    status: PublicationStatus.MENUNGGU_PERSETUJUAN,
                },
            });
        });
    });

    describe("createWithEvidences", () => {
        it("menyimpan pengajuan beserta bukti foto dan memperbarui status masjid dalam satu transaksi", async () => {
            // Arrange
            const submittedAt = new Date("2026-12-08T10:00:00.000Z");
            const slaDueAt = new Date("2026-12-09T10:00:00.000Z");
            mockPrisma.publicationRequest.create.mockResolvedValue(buildRawRow());
            mockPrisma.mosque.update.mockResolvedValue({});

            // Act
            const result = await repository.createWithEvidences({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology:
                    "Verifikasi faktual lapangan telah selesai dilaksanakan oleh tim LTMNU.",
                status: PublicationStatus.MENUNGGU_PERSETUJUAN,
                submittedAt,
                slaDueAt,
                evidences: [
                    {
                        storageKey: "publication-evidences/mosque-1/ev-1.jpg",
                        fileName: "bukti-1.jpg",
                        mimeType: "image/jpeg",
                        sizeBytes: 2048,
                        sortOrder: 0,
                    },
                ],
            });

            // Assert
            expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
            expect(mockPrisma.publicationRequest.create).toHaveBeenCalledTimes(1);
            expect(mockPrisma.mosque.update).toHaveBeenCalledWith({
                where: { id: "mosque-1" },
                data: { publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN },
            });
            expect(result.id).toBe("req-1");
            expect(result.mosqueName).toBe("Masjid Agung Al-Ittihad");
            expect(result.evidences).toHaveLength(1);
        });
    });

    describe("findById", () => {
        it("mengembalikan record lengkap saat ditemukan dan null saat tidak ada", async () => {
            // Arrange
            mockPrisma.publicationRequest.findUnique
                .mockResolvedValueOnce(buildRawRow())
                .mockResolvedValueOnce(null);

            // Act
            const found = await repository.findById("req-1");
            const notFound = await repository.findById("req-404");

            // Assert
            expect(found?.id).toBe("req-1");
            expect(found?.submittedByName).toBe("Admin LTMNU");
            expect(notFound).toBeNull();
        });
    });

    describe("paginate", () => {
        it("menerapkan filter overdueOnly, submittedById, search, serta paginasi skip/take", async () => {
            // Arrange
            mockPrisma.publicationRequest.findMany.mockResolvedValue([buildRawRow()]);
            mockPrisma.publicationRequest.count.mockResolvedValue(1);

            // Act
            const result = await repository.paginate({
                submittedById: "admin-1",
                search: "Al-Ittihad",
                overdueOnly: true,
                page: 2,
                limit: 10,
                skip: 10,
            });

            // Assert
            expect(result.items).toHaveLength(1);
            expect(result.total).toBe(1);
            expect(mockPrisma.publicationRequest.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    skip: 10,
                    take: 10,
                    where: expect.objectContaining({
                        submittedById: "admin-1",
                        status: PublicationStatus.MENUNGGU_PERSETUJUAN,
                        slaDueAt: { lt: expect.any(Date) },
                        OR: expect.any(Array),
                    }),
                }),
            );
        });
    });

    describe("reviewAndSyncMosque", () => {
        it("mengisi publishedAt pada masjid ketika keputusan DISETUJUI", async () => {
            // Arrange
            const reviewedAt = new Date("2026-12-08T16:00:00.000Z");
            mockPrisma.publicationRequest.update.mockResolvedValue(
                buildRawRow({
                    status: PublicationStatus.DISETUJUI,
                    reviewedById: "super-1",
                    reviewedBy: { id: "super-1", name: "SuperAdmin" },
                    reviewedAt,
                    reviewNotes: "Lengkap dan valid.",
                }),
            );
            mockPrisma.mosque.update.mockResolvedValue({});

            // Act
            const result = await repository.reviewAndSyncMosque({
                id: "req-1",
                mosqueId: "mosque-1",
                decision: "DISETUJUI",
                reviewedById: "super-1",
                reviewedAt,
                reviewNotes: "Lengkap dan valid.",
            });

            // Assert
            expect(mockPrisma.mosque.update).toHaveBeenCalledWith({
                where: { id: "mosque-1" },
                data: {
                    publicationStatus: PublicationStatus.DISETUJUI,
                    publishedAt: reviewedAt,
                },
            });
            expect(result.status).toBe(PublicationStatus.DISETUJUI);
            expect(result.reviewedByName).toBe("SuperAdmin");
        });

        it("mengosongkan publishedAt pada masjid ketika keputusan DITOLAK", async () => {
            // Arrange
            const reviewedAt = new Date("2026-12-08T16:00:00.000Z");
            mockPrisma.publicationRequest.update.mockResolvedValue(
                buildRawRow({
                    status: PublicationStatus.DITOLAK,
                    reviewedById: "super-1",
                    reviewedBy: { id: "super-1", name: "SuperAdmin" },
                    reviewedAt,
                    reviewNotes: "Foto tampak depan belum terlihat jelas.",
                }),
            );
            mockPrisma.mosque.update.mockResolvedValue({});

            // Act
            const result = await repository.reviewAndSyncMosque({
                id: "req-1",
                mosqueId: "mosque-1",
                decision: "DITOLAK",
                reviewedById: "super-1",
                reviewedAt,
                reviewNotes: "Foto tampak depan belum terlihat jelas.",
            });

            // Assert
            expect(mockPrisma.mosque.update).toHaveBeenCalledWith({
                where: { id: "mosque-1" },
                data: {
                    publicationStatus: PublicationStatus.DITOLAK,
                    publishedAt: null,
                },
            });
            expect(result.status).toBe(PublicationStatus.DITOLAK);
        });
    });

    describe("findEvidenceById", () => {
        it("mengembalikan metadata bukti foto saat ditemukan dan null jika tidak ada", async () => {
            // Arrange
            const createdAt = new Date("2026-12-08T10:00:00.000Z");
            mockPrisma.publicationEvidence.findUnique
                .mockResolvedValueOnce({
                    id: "ev-1",
                    publicationRequestId: "req-1",
                    storageKey: "publication-evidences/mosque-1/ev-1.jpg",
                    fileName: "bukti-1.jpg",
                    mimeType: "image/jpeg",
                    sizeBytes: 2048,
                    sortOrder: 0,
                    createdAt,
                })
                .mockResolvedValueOnce(null);

            // Act
            const found = await repository.findEvidenceById("ev-1");
            const missing = await repository.findEvidenceById("ev-404");

            // Assert
            expect(found?.storageKey).toBe("publication-evidences/mosque-1/ev-1.jpg");
            expect(missing).toBeNull();
        });
    });
});
