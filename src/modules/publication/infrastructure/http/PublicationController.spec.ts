import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { err, ok } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import type { PublicationService } from "@/modules/publication/application/services/PublicationService";
import type { PublicationResponseDTO } from "@/modules/publication/domain/dto/PublicationResponseDTO";
import type { PublicationActor } from "@/modules/publication/domain/types/PublicationMetadata";
import {
    type PublicationActorResolver,
    PublicationController,
} from "@/modules/publication/infrastructure/http/PublicationController";

const VALID_MOSQUE_ID = "11111111-1111-4111-8111-111111111111";
const VALID_REQUEST_ID = "22222222-2222-4222-8222-222222222222";
const VALID_EVIDENCE_ID = "33333333-3333-4333-8333-333333333333";

interface MockPublicationService {
    submit: ReturnType<typeof vi.fn>;
    paginate: ReturnType<typeof vi.fn>;
    getById: ReturnType<typeof vi.fn>;
    review: ReturnType<typeof vi.fn>;
    getEvidence: ReturnType<typeof vi.fn>;
}

function buildResponseDTO(
    overrides: Partial<PublicationResponseDTO> = {},
): PublicationResponseDTO {
    return {
        id: VALID_REQUEST_ID,
        mosqueId: VALID_MOSQUE_ID,
        mosqueName: "Masjid Agung Al-Ittihad",
        mosqueLtmnuCode: "LTMNU-001",
        submittedById: "admin-1",
        submittedByName: "Admin LTMNU",
        chronology:
            "Verifikasi faktual lapangan telah selesai dilakukan oleh tim LTMNU.",
        status: "MENUNGGU_PERSETUJUAN",
        submittedAt: "2026-12-08T10:00:00.000Z",
        slaDueAt: "2026-12-09T10:00:00.000Z",
        slaState: "ON_TRACK",
        remainingHours: 24,
        reviewedById: null,
        reviewedByName: null,
        reviewedAt: null,
        reviewNotes: null,
        evidences: [],
        ...overrides,
    };
}

function createMultipartRequest(formData: FormData): NextRequest {
    const req = new NextRequest("http://localhost:3000/api/publications", {
        method: "POST",
    });
    Object.defineProperty(req, "formData", {
        value: async () => formData,
    });
    return req;
}

describe("PublicationController", () => {
    let service: MockPublicationService;
    let fileStorage: FileStorageInterface;
    let resolveActor: ReturnType<typeof vi.fn<PublicationActorResolver>>;
    let controller: PublicationController;

    const adminActor: PublicationActor = {
        userId: "admin-1",
        role: "ADMIN_LTMNU",
    };
    const superAdminActor: PublicationActor = {
        userId: "super-1",
        role: "SUPER_ADMIN",
    };

    beforeEach(() => {
        service = {
            submit: vi.fn(),
            paginate: vi.fn(),
            getById: vi.fn(),
            review: vi.fn(),
            getEvidence: vi.fn(),
        };

        fileStorage = {
            save: vi.fn(),
            read: vi.fn(),
            remove: vi.fn(),
        };

        resolveActor = vi.fn<PublicationActorResolver>();

        controller = new PublicationController(
            service as unknown as PublicationService,
            fileStorage,
            resolveActor,
        );
    });

    describe("submit", () => {
        it("mengembalikan 401 jika sesi pengguna tidak valid", async () => {
            // Arrange
            resolveActor.mockResolvedValue(null);
            const req = createMultipartRequest(new FormData());

            // Act
            const res = await controller.submit(req);

            // Assert
            expect(res.status).toBe(401);
            expect(service.submit).not.toHaveBeenCalled();
        });

        it("mengembalikan 400 jika mosqueId bukan UUID atau kronologi terlalu pendek", async () => {
            // Arrange
            resolveActor.mockResolvedValue(adminActor);
            const formData = new FormData();
            formData.append("mosqueId", "bukan-uuid");
            formData.append("chronology", "Pendek");
            const req = createMultipartRequest(formData);

            // Act
            const res = await controller.submit(req);

            // Assert
            expect(res.status).toBe(400);
            expect(service.submit).not.toHaveBeenCalled();
        });

        it("mengekstrak file multipart dari field files/evidences dan meneruskan ke PublicationService", async () => {
            // Arrange
            resolveActor.mockResolvedValue(adminActor);
            service.submit.mockResolvedValue(ok(buildResponseDTO()));

            const formData = new FormData();
            formData.append("mosqueId", VALID_MOSQUE_ID);
            formData.append(
                "chronology",
                "Verifikasi faktual lapangan telah selesai dilakukan oleh tim LTMNU.",
            );
            formData.append(
                "files",
                new File([new Uint8Array([1, 2, 3])], "foto-1.jpg", {
                    type: "image/jpeg",
                }),
            );
            formData.append(
                "evidences",
                new File([new Uint8Array([4, 5, 6])], "foto-2.png", {
                    type: "image/png",
                }),
            );

            const req = createMultipartRequest(formData);

            // Act
            const res = await controller.submit(req);

            // Assert
            expect(res.status).toBe(200);
            expect(service.submit).toHaveBeenCalledTimes(1);
            expect(service.submit).toHaveBeenCalledWith(
                adminActor,
                expect.objectContaining({
                    mosqueId: VALID_MOSQUE_ID,
                    files: expect.arrayContaining([
                        expect.objectContaining({
                            fileName: "foto-1.jpg",
                            mimeType: "image/jpeg",
                            sizeBytes: 3,
                        }),
                        expect.objectContaining({
                            fileName: "foto-2.png",
                            mimeType: "image/png",
                            sizeBytes: 3,
                        }),
                    ]),
                }),
            );
        });
    });

    describe("list", () => {
        it("mengembalikan 400 jika parameter query tidak valid", async () => {
            // Arrange
            resolveActor.mockResolvedValue(adminActor);
            const req = new NextRequest(
                "http://localhost:3000/api/publications?limit=999",
            );

            // Act
            const res = await controller.list(req);

            // Assert
            expect(res.status).toBe(400);
            expect(service.paginate).not.toHaveBeenCalled();
        });

        it("mem-parsing filter query dan memanggil PublicationService.paginate", async () => {
            // Arrange
            resolveActor.mockResolvedValue(superAdminActor);
            service.paginate.mockResolvedValue(
                ok({
                    items: [buildResponseDTO()],
                    total: 1,
                    page: 2,
                    limit: 15,
                    totalPages: 1,
                }),
            );
            const req = new NextRequest(
                "http://localhost:3000/api/publications?search=Ittihad&status=MENUNGGU_PERSETUJUAN&overdueOnly=true&page=2&limit=15",
            );

            // Act
            const res = await controller.list(req);

            // Assert
            expect(res.status).toBe(200);
            expect(service.paginate).toHaveBeenCalledWith(superAdminActor, {
                search: "Ittihad",
                status: "MENUNGGU_PERSETUJUAN",
                mosqueId: undefined,
                overdueOnly: true,
                page: 2,
                limit: 15,
            });
        });
    });

    describe("getById", () => {
        it("mengembalikan 400 jika format ID pengajuan bukan UUID", async () => {
            // Arrange
            resolveActor.mockResolvedValue(adminActor);
            const req = new NextRequest(
                "http://localhost:3000/api/publications/invalid-id",
            );

            // Act
            const res = await controller.getById(req, "invalid-id");

            // Assert
            expect(res.status).toBe(400);
            expect(service.getById).not.toHaveBeenCalled();
        });

        it("mengembalikan 200 saat detail pengajuan ditemukan", async () => {
            // Arrange
            resolveActor.mockResolvedValue(adminActor);
            service.getById.mockResolvedValue(ok(buildResponseDTO()));
            const req = new NextRequest(
                `http://localhost:3000/api/publications/${VALID_REQUEST_ID}`,
            );

            // Act
            const res = await controller.getById(req, VALID_REQUEST_ID);

            // Assert
            expect(res.status).toBe(200);
            expect(service.getById).toHaveBeenCalledWith(
                adminActor,
                VALID_REQUEST_ID,
            );
        });
    });

    describe("review", () => {
        it("mengembalikan 400 jika keputusan DITOLAK tanpa alasan minimal 10 karakter", async () => {
            // Arrange
            resolveActor.mockResolvedValue(superAdminActor);
            const req = new NextRequest(
                `http://localhost:3000/api/publications/${VALID_REQUEST_ID}/review`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ decision: "DITOLAK", reviewNotes: "Singkat" }),
                },
            );

            // Act
            const res = await controller.review(req, VALID_REQUEST_ID);

            // Assert
            expect(res.status).toBe(400);
            expect(service.review).not.toHaveBeenCalled();
        });

        it("meneruskan keputusan DISETUJUI ke PublicationService.review dan mengembalikan 200", async () => {
            // Arrange
            resolveActor.mockResolvedValue(superAdminActor);
            service.review.mockResolvedValue(
                ok(buildResponseDTO({ status: "DISETUJUI", slaState: "COMPLETED" })),
            );
            const req = new NextRequest(
                `http://localhost:3000/api/publications/${VALID_REQUEST_ID}/review`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        decision: "DISETUJUI",
                        reviewNotes: "Semua bukti foto dan kronologi valid.",
                    }),
                },
            );

            // Act
            const res = await controller.review(req, VALID_REQUEST_ID);

            // Assert
            expect(res.status).toBe(200);
            expect(service.review).toHaveBeenCalledWith(superAdminActor, {
                publicationRequestId: VALID_REQUEST_ID,
                decision: "DISETUJUI",
                reviewNotes: "Semua bukti foto dan kronologi valid.",
            });
        });
    });

    describe("getEvidenceById", () => {
        it("mengembalikan 404 jika file fisik tidak ditemukan di FileStorageInterface", async () => {
            // Arrange
            resolveActor.mockResolvedValue(superAdminActor);
            service.getEvidence.mockResolvedValue(
                ok({
                    id: VALID_EVIDENCE_ID,
                    publicationRequestId: VALID_REQUEST_ID,
                    storageKey: "publication-evidences/mosque-1/missing.jpg",
                    fileName: "missing.jpg",
                    mimeType: "image/jpeg",
                    sizeBytes: 1024,
                    sortOrder: 0,
                    createdAt: new Date("2026-12-08T10:00:00.000Z"),
                }),
            );
            vi.mocked(fileStorage.read).mockResolvedValue(null);

            const req = new NextRequest(
                `http://localhost:3000/api/publications/evidences/${VALID_EVIDENCE_ID}`,
            );

            // Act
            const res = await controller.getEvidenceById(req, VALID_EVIDENCE_ID);

            // Assert
            expect(res.status).toBe(404);
        });

        it("mengalihkan (307) jika storageKey berupa URL eksternal", async () => {
            // Arrange
            resolveActor.mockResolvedValue(superAdminActor);
            service.getEvidence.mockResolvedValue(
                ok({
                    id: VALID_EVIDENCE_ID,
                    publicationRequestId: VALID_REQUEST_ID,
                    storageKey: "https://cdn.example.com/evidences/foto.jpg",
                    fileName: "foto.jpg",
                    mimeType: "image/jpeg",
                    sizeBytes: 1024,
                    sortOrder: 0,
                    createdAt: new Date("2026-12-08T10:00:00.000Z"),
                }),
            );

            const req = new NextRequest(
                `http://localhost:3000/api/publications/evidences/${VALID_EVIDENCE_ID}`,
            );

            // Act
            const res = await controller.getEvidenceById(req, VALID_EVIDENCE_ID);

            // Assert
            expect(res.status).toBe(307);
            expect(res.headers.get("location")).toBe(
                "https://cdn.example.com/evidences/foto.jpg",
            );
        });

        it("melakukan streaming byte gambar dengan header Content-Type dan Content-Disposition yang sesuai", async () => {
            // Arrange
            resolveActor.mockResolvedValue(adminActor);
            service.getEvidence.mockResolvedValue(
                ok({
                    id: VALID_EVIDENCE_ID,
                    publicationRequestId: VALID_REQUEST_ID,
                    storageKey: "publication-evidences/mosque-1/foto-1.jpg",
                    fileName: "foto-1.jpg",
                    mimeType: "image/jpeg",
                    sizeBytes: 4,
                    sortOrder: 0,
                    createdAt: new Date("2026-12-08T10:00:00.000Z"),
                }),
            );
            vi.mocked(fileStorage.read).mockResolvedValue(
                new Uint8Array([255, 216, 255, 224]),
            );

            const req = new NextRequest(
                `http://localhost:3000/api/publications/evidences/${VALID_EVIDENCE_ID}`,
            );

            // Act
            const res = await controller.getEvidenceById(req, VALID_EVIDENCE_ID);
            const bodyBuffer = new Uint8Array(await res.arrayBuffer());

            // Assert
            expect(res.status).toBe(200);
            expect(res.headers.get("Content-Type")).toBe("image/jpeg");
            expect(res.headers.get("Content-Disposition")).toBe(
                'inline; filename="foto-1.jpg"',
            );
            expect(Array.from(bodyBuffer)).toEqual([255, 216, 255, 224]);
        });

        it("mengembalikan status error dari domain jika akses bukti foto ditolak", async () => {
            // Arrange
            resolveActor.mockResolvedValue(adminActor);
            service.getEvidence.mockResolvedValue(
                err(new DomainError("FORBIDDEN", "Akses ditolak.", 403)),
            );

            const req = new NextRequest(
                `http://localhost:3000/api/publications/evidences/${VALID_EVIDENCE_ID}`,
            );

            // Act
            const res = await controller.getEvidenceById(req, VALID_EVIDENCE_ID);

            // Assert
            expect(res.status).toBe(403);
        });
    });
});