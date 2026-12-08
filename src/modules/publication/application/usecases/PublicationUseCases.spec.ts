import { describe, expect, it } from "vitest";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import { CreatePublicationUseCase } from "@/modules/publication/application/usecases/CreatePublicationUseCase";
import { GetPublicationByIdUseCase } from "@/modules/publication/application/usecases/GetPublicationByIdUseCase";
import { GetPublicationEvidenceUseCase } from "@/modules/publication/application/usecases/GetPublicationEvidenceUseCase";
import { PaginatePublicationsUseCase } from "@/modules/publication/application/usecases/PaginatePublicationsUseCase";
import { ReviewPublicationUseCase } from "@/modules/publication/application/usecases/ReviewPublicationUseCase";
import type { UploadedEvidenceFileDTO } from "@/modules/publication/domain/dto/PublicationRequestDTO";
import type {
    MosquePublicationEligibility,
    PublicationRepositoryPort,
} from "@/modules/publication/domain/interfaces/PublicationInterfaces";
import type {
    PublicationActor,
    PublicationRequestRecord,
} from "@/modules/publication/domain/types/PublicationMetadata";

describe("Publication Use Cases (Submit Batch 1-3 Photos, SLA 24h, Scope & SuperAdmin Approval)", () => {
    const adminActor: PublicationActor = { userId: "admin-1", role: "ADMIN_LTMNU" };
    const otherAdminActor: PublicationActor = { userId: "admin-2", role: "ADMIN_LTMNU" };
    const superAdminActor: PublicationActor = { userId: "super-1", role: "SUPER_ADMIN" };
    const pengurusActor: PublicationActor = { userId: "pengurus-1", role: "PENGURUS_MASJID" };

    const validChronology =
        "Tim LTMNU telah melakukan verifikasi faktual ke lokasi masjid dan memeriksa berkas takmir.";

    const buildFile = (
        overrides: Partial<UploadedEvidenceFileDTO> = {},
    ): UploadedEvidenceFileDTO => ({
        fileName: "bukti-1.jpg",
        mimeType: "image/jpeg",
        sizeBytes: 1024,
        buffer: new Uint8Array([1, 2, 3]),
        ...overrides,
    });

    const buildRecord = (
        overrides: Partial<PublicationRequestRecord> = {},
    ): PublicationRequestRecord => ({
        id: "req-1",
        mosqueId: "mosque-1",
        mosqueName: "Masjid Agung Al-Ittihad",
        mosqueLtmnuCode: "LTMNU-001",
        submittedById: "admin-1",
        submittedByName: "Admin LTMNU",
        chronology: validChronology,
        status: "MENUNGGU_PERSETUJUAN",
        submittedAt: new Date("2026-12-08T10:00:00.000Z"),
        slaDueAt: new Date("2026-12-09T10:00:00.000Z"),
        reviewedById: null,
        reviewedByName: null,
        reviewedAt: null,
        reviewNotes: null,
        evidences: [
            {
                id: "ev-1",
                publicationRequestId: "req-1",
                storageKey: "publication-evidences/mosque-1/ev-1.jpg",
                fileName: "bukti-1.jpg",
                mimeType: "image/jpeg",
                sizeBytes: 1024,
                sortOrder: 0,
                createdAt: new Date("2026-12-08T10:00:00.000Z"),
            },
        ],
        ...overrides,
    });

    const setup = (options?: {
        initialRecords?: PublicationRequestRecord[];
        mosqueEligibility?: MosquePublicationEligibility | null;
        failOnCreate?: boolean;
    }) => {
        const records: PublicationRequestRecord[] = [...(options?.initialRecords ?? [])];
        const savedKeys: string[] = [];
        const removedKeys: string[] = [];

        const eligibility: MosquePublicationEligibility | null =
            options?.mosqueEligibility === undefined
                ? {
                    id: "mosque-1",
                    verificationStatus: "TERVERIFIKASI",
                    publicationStatus: "BELUM_DIAJUKAN",
                }
                : options.mosqueEligibility;

        const storage: FileStorageInterface = {
            async save(buffer, extension, opts) {
                const key = `${opts?.folder ?? "pub"}/file-${savedKeys.length + 1}.${extension}`;
                savedKeys.push(key);
                return { storageKey: key, sizeBytes: buffer.byteLength };
            },
            async read() {
                return new Uint8Array([1, 2, 3]);
            },
            async remove(storageKey) {
                removedKeys.push(storageKey);
            },
        };

        const repo: PublicationRepositoryPort = {
            async findMosqueEligibility(mosqueId) {
                return eligibility && eligibility.id === mosqueId ? eligibility : null;
            },
            async hasPendingRequestForMosque(mosqueId) {
                return records.some(
                    (r) => r.mosqueId === mosqueId && r.status === "MENUNGGU_PERSETUJUAN",
                );
            },
            async createWithEvidences(input) {
                if (options?.failOnCreate) {
                    throw new Error("Simulated DB failure");
                }
                const newId = `req-${records.length + 1}`;
                const created: PublicationRequestRecord = {
                    id: newId,
                    mosqueId: input.mosqueId,
                    mosqueName: "Masjid Agung Al-Ittihad",
                    mosqueLtmnuCode: "LTMNU-001",
                    submittedById: input.submittedById,
                    submittedByName: "Admin LTMNU",
                    chronology: input.chronology,
                    status: input.status,
                    submittedAt: input.submittedAt,
                    slaDueAt: input.slaDueAt,
                    reviewedById: null,
                    reviewedByName: null,
                    reviewedAt: null,
                    reviewNotes: null,
                    evidences: input.evidences.map((ev, idx) => ({
                        id: `ev-${newId}-${idx + 1}`,
                        publicationRequestId: newId,
                        storageKey: ev.storageKey,
                        fileName: ev.fileName,
                        mimeType: ev.mimeType,
                        sizeBytes: ev.sizeBytes,
                        sortOrder: ev.sortOrder,
                        createdAt: input.submittedAt,
                    })),
                };
                records.push(created);
                return created;
            },
            async findById(id) {
                return records.find((r) => r.id === id) ?? null;
            },
            async paginate(query) {
                const filtered = records.filter((r) => {
                    if (query.submittedById && r.submittedById !== query.submittedById) {
                        return false;
                    }
                    if (query.status && r.status !== query.status) {
                        return false;
                    }
                    if (query.mosqueId && r.mosqueId !== query.mosqueId) {
                        return false;
                    }
                    return true;
                });
                return {
                    items: filtered.slice(query.skip, query.skip + query.limit),
                    total: filtered.length,
                };
            },
            async reviewAndSyncMosque(input) {
                const idx = records.findIndex((r) => r.id === input.id);
                const existing = records[idx];
                if (!existing) {
                    throw new Error("Record not found");
                }
                const updated: PublicationRequestRecord = {
                    ...existing,
                    status: input.decision,
                    reviewedById: input.reviewedById,
                    reviewedByName: "SuperAdmin",
                    reviewedAt: input.reviewedAt,
                    reviewNotes: input.reviewNotes,
                };
                records[idx] = updated;
                return updated;
            },
            async findEvidenceById(id) {
                for (const r of records) {
                    const found = r.evidences.find((e) => e.id === id);
                    if (found) return found;
                }
                return null;
            },
        };

        return {
            createPublication: new CreatePublicationUseCase(repo, storage),
            paginatePublications: new PaginatePublicationsUseCase(repo),
            getPublicationById: new GetPublicationByIdUseCase(repo),
            reviewPublication: new ReviewPublicationUseCase(repo),
            getEvidence: new GetPublicationEvidenceUseCase(repo),
            savedKeys,
            removedKeys,
        };
    };

    it("submits batch 1-3 photos with 24-hour SLA and blocks non-ADMIN_LTMNU roles", async () => {
        const { createPublication, savedKeys } = setup();

        const forbidden = await createPublication.execute(superAdminActor, {
            mosqueId: "mosque-1",
            chronology: validChronology,
            files: [buildFile()],
        });
        expect(forbidden.ok).toBe(false);

        const res = await createPublication.execute(adminActor, {
            mosqueId: "mosque-1",
            chronology: validChronology,
            files: [
                buildFile({ fileName: "foto-1.jpg", mimeType: "image/jpeg" }),
                buildFile({ fileName: "foto-2.png", mimeType: "image/png" }),
            ],
        });

        expect(res.ok).toBe(true);
        if (!res.ok) return;

        expect(savedKeys).toHaveLength(2);
        expect(res.value.status).toBe("MENUNGGU_PERSETUJUAN");
        expect(res.value.evidences).toHaveLength(2);

        const diffMs =
            new Date(res.value.slaDueAt).getTime() -
            new Date(res.value.submittedAt).getTime();
        expect(diffMs).toBe(24 * 60 * 60 * 1000);
    });

    it("rejects invalid photo count (0 or 4), short chronology, or unsupported MIME type", async () => {
        const { createPublication, savedKeys } = setup();

        const zeroPhotos = await createPublication.execute(adminActor, {
            mosqueId: "mosque-1",
            chronology: validChronology,
            files: [],
        });
        const fourPhotos = await createPublication.execute(adminActor, {
            mosqueId: "mosque-1",
            chronology: validChronology,
            files: [buildFile(), buildFile(), buildFile(), buildFile()],
        });
        const shortChronology = await createPublication.execute(adminActor, {
            mosqueId: "mosque-1",
            chronology: "Singkat",
            files: [buildFile()],
        });
        const invalidMime = await createPublication.execute(adminActor, {
            mosqueId: "mosque-1",
            chronology: validChronology,
            files: [buildFile({ fileName: "doc.pdf", mimeType: "application/pdf" })],
        });

        expect(zeroPhotos.ok).toBe(false);
        expect(fourPhotos.ok).toBe(false);
        expect(shortChronology.ok).toBe(false);
        expect(invalidMime.ok).toBe(false);
        expect(savedKeys).toHaveLength(0);
    });

    it("rolls back uploaded files from storage when database persistence fails", async () => {
        const { createPublication, savedKeys, removedKeys } = setup({
            failOnCreate: true,
        });

        const res = await createPublication.execute(adminActor, {
            mosqueId: "mosque-1",
            chronology: validChronology,
            files: [buildFile(), buildFile({ fileName: "foto-2.png", mimeType: "image/png" })],
        });

        expect(res.ok).toBe(false);
        expect(savedKeys).toHaveLength(2);
        expect(removedKeys).toEqual(savedKeys);
    });

    it("scopes pagination and detail view for ADMIN_LTMNU while SUPER_ADMIN sees all", async () => {
        const { paginatePublications, getPublicationById, getEvidence } = setup({
            initialRecords: [
                buildRecord({ id: "req-1", submittedById: "admin-1" }),
                buildRecord({ id: "req-2", submittedById: "admin-2", mosqueId: "mosque-2" }),
            ],
        });

        const adminList = await paginatePublications.execute(adminActor, {});
        expect(adminList.ok).toBe(true);
        if (adminList.ok) {
            expect(adminList.value.items).toHaveLength(1);
            expect(adminList.value.items[0]?.id).toBe("req-1");
        }

        const superList = await paginatePublications.execute(superAdminActor, {});
        expect(superList.ok).toBe(true);
        if (superList.ok) {
            expect(superList.value.items).toHaveLength(2);
        }

        const forbiddenDetail = await getPublicationById.execute(otherAdminActor, "req-1");
        expect(forbiddenDetail.ok).toBe(false);

        const forbiddenEvidence = await getEvidence.execute(otherAdminActor, "ev-1");
        expect(forbiddenEvidence.ok).toBe(false);

        const forbiddenPengurus = await paginatePublications.execute(pengurusActor, {});
        expect(forbiddenPengurus.ok).toBe(false);
    });

    it("allows only SUPER_ADMIN to approve or reject and requires notes on rejection", async () => {
        const { reviewPublication } = setup({
            initialRecords: [buildRecord({ id: "req-1" })],
        });

        const adminAttempt = await reviewPublication.execute(adminActor, {
            publicationRequestId: "req-1",
            decision: "DISETUJUI",
        });
        expect(adminAttempt.ok).toBe(false);

        const rejectWithoutNotes = await reviewPublication.execute(superAdminActor, {
            publicationRequestId: "req-1",
            decision: "DITOLAK",
            reviewNotes: "Kurang",
        });
        expect(rejectWithoutNotes.ok).toBe(false);

        const approved = await reviewPublication.execute(superAdminActor, {
            publicationRequestId: "req-1",
            decision: "DISETUJUI",
            reviewNotes: "Bukti foto dan kronologi sudah sesuai.",
        });
        expect(approved.ok).toBe(true);
        if (!approved.ok) return;

        expect(approved.value.status).toBe("DISETUJUI");
        expect(approved.value.slaState).toBe("COMPLETED");

        const doubleReview = await reviewPublication.execute(superAdminActor, {
            publicationRequestId: "req-1",
            decision: "DITOLAK",
            reviewNotes: "Alasan penolakan yang cukup panjang.",
        });
        expect(doubleReview.ok).toBe(false);
    });
});