/** @vitest-environment jsdom */

import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
    PaginatedPublicationResponseDTO,
    PublicationResponseDTO,
} from "@/modules/publication/domain/dto/PublicationResponseDTO";
import {
    getPublicationEvidenceUrl,
    usePublicationApi,
    validateBatchEvidenceFiles,
} from "@/modules/publication/presentation/hooks/usePublicationApi";

function buildPublicationDTO(
    overrides: Partial<PublicationResponseDTO> = {},
): PublicationResponseDTO {
    return {
        id: "req-1",
        mosqueId: "mosque-1",
        mosqueName: "Masjid Agung Al-Ittihad",
        mosqueLtmnuCode: "LTMNU-001",
        submittedById: "admin-1",
        submittedByName: "Admin LTMNU",
        chronology:
            "Tim LTMNU telah melakukan verifikasi faktual ke lokasi masjid dan memeriksa berkas takmir.",
        status: "MENUNGGU_PERSETUJUAN",
        submittedAt: "2026-12-08T10:00:00.000Z",
        slaDueAt: "2026-12-09T10:00:00.000Z",
        slaState: "ON_TRACK",
        remainingHours: 24,
        reviewedById: null,
        reviewedByName: null,
        reviewedAt: null,
        reviewNotes: null,
        evidences: [
            {
                id: "ev-1",
                fileName: "bukti-1.jpg",
                mimeType: "image/jpeg",
                sizeBytes: 1024,
                sortOrder: 0,
                url: "/api/publications/evidences/ev-1",
            },
        ],
        ...overrides,
    };
}

function makeImageFile(
    name = "bukti-1.jpg",
    type = "image/jpeg",
    sizeBytes = 1024,
): File {
    return new File([new Uint8Array(sizeBytes)], name, { type });
}

function mockJsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}

describe("Publication Hook Helpers", () => {
    it("memvalidasi jumlah, format MIME, dan ukuran batch foto bukti (1-3 gambar)", () => {
        // Arrange
        const validFiles = [
            makeImageFile("1.jpg", "image/jpeg", 2048),
            makeImageFile("2.png", "image/png", 2048),
            makeImageFile("3.webp", "image/webp", 2048),
        ];
        const tooManyFiles = [...validFiles, makeImageFile("4.jpg")];
        const invalidMimeFile = [makeImageFile("berkas.pdf", "application/pdf")];
        const emptyFile = [makeImageFile("kosong.jpg", "image/jpeg", 0)];
        const oversizedFile = [
            makeImageFile("besar.jpg", "image/jpeg", 5 * 1024 * 1024 + 1),
        ];

        // Act & Assert
        expect(validateBatchEvidenceFiles(validFiles)).toBeNull();
        expect(validateBatchEvidenceFiles([])).not.toBeNull();
        expect(validateBatchEvidenceFiles(tooManyFiles)).not.toBeNull();
        expect(validateBatchEvidenceFiles(invalidMimeFile)).not.toBeNull();
        expect(validateBatchEvidenceFiles(emptyFile)).not.toBeNull();
        expect(validateBatchEvidenceFiles(oversizedFile)).not.toBeNull();
    });

    it("membentuk URL endpoint bukti foto dengan encodeURIComponent", () => {
        // Arrange & Act
        const url = getPublicationEvidenceUrl("ev/123");

        // Assert
        expect(url).toBe("/api/publications/evidences/ev%2F123");
    });
});

describe("usePublicationApi", () => {
    const validChronology =
        "Tim LTMNU telah melakukan verifikasi faktual ke lokasi masjid dan memeriksa berkas takmir.";

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("memuat daftar pengajuan publikasi beserta query parameter dan metadata paginasi", async () => {
        // Arrange
        const paginatedData: PaginatedPublicationResponseDTO = {
            items: [buildPublicationDTO()],
            total: 1,
            page: 2,
            limit: 15,
            totalPages: 1,
        };
        const fetchSpy = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(mockJsonResponse({ ok: true, data: paginatedData }));

        const { result } = renderHook(() => usePublicationApi());
        const fetched: { value: PaginatedPublicationResponseDTO | null } = {
            value: null,
        };

        // Act
        await act(async () => {
            fetched.value = await result.current.fetchPublications({
                search: "Ittihad",
                status: "MENUNGGU_PERSETUJUAN",
                overdueOnly: true,
                page: 2,
                limit: 15,
            });
        });

        // Assert
        expect(fetchSpy).toHaveBeenCalledWith(
            "/api/publications?search=Ittihad&status=MENUNGGU_PERSETUJUAN&overdueOnly=true&page=2&limit=15",
            { method: "GET", credentials: "same-origin" },
        );
        expect(fetched.value).toEqual(paginatedData);
        expect(result.current.publications).toHaveLength(1);
        expect(result.current.pagination).toEqual({
            total: 1,
            page: 2,
            limit: 15,
            totalPages: 1,
        });
        expect(result.current.error).toBeNull();
    });

    it("menyimpan pesan error dan mengembalikan null saat fetchPublications gagal", async () => {
        // Arrange
        vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
            mockJsonResponse(
                { ok: false, message: "Sesi tidak valid atau telah berakhir." },
                401,
            ),
        );
        const { result } = renderHook(() => usePublicationApi());
        const fetched: { value: PaginatedPublicationResponseDTO | null } = {
            value: null,
        };

        // Act
        await act(async () => {
            fetched.value = await result.current.fetchPublications();
        });

        // Assert
        expect(fetched.value).toBeNull();
        expect(result.current.error).toBe("Sesi tidak valid atau telah berakhir.");

        act(() => {
            result.current.clearError();
        });
        expect(result.current.error).toBeNull();
    });

    it("memuat detail pengajuan publikasi dan mereset state saat resetSelectedPublication dipanggil", async () => {
        // Arrange
        const detail = buildPublicationDTO({ id: "req-99" });
        vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
            mockJsonResponse({ ok: true, data: detail }),
        );
        const { result } = renderHook(() => usePublicationApi());

        // Act
        await act(async () => {
            await result.current.fetchPublicationById("req-99");
        });

        // Assert
        expect(result.current.selectedPublication?.id).toBe("req-99");

        act(() => {
            result.current.resetSelectedPublication();
        });
        expect(result.current.selectedPublication).toBeNull();
    });

    it("melakukan validasi client-side sebelum mengirim POST pada submitPublication", async () => {
        // Arrange
        const fetchSpy = vi.spyOn(globalThis, "fetch");
        const { result } = renderHook(() => usePublicationApi());

        // Act: 0 foto
        await act(async () => {
            const noFilesRes = await result.current.submitPublication({
                mosqueId: "mosque-1",
                chronology: validChronology,
                files: [],
            });
            expect(noFilesRes).toBeNull();
        });
        expect(result.current.error).toContain("minimal 1 dan maksimal 3");
        expect(fetchSpy).not.toHaveBeenCalled();

        // Act: kronologi kurang dari 20 karakter
        await act(async () => {
            const shortChronoRes = await result.current.submitPublication({
                mosqueId: "mosque-1",
                chronology: "Singkat",
                files: [makeImageFile()],
            });
            expect(shortChronoRes).toBeNull();
        });
        expect(result.current.error).toContain("antara 20 hingga 3000 karakter");
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("mengirim FormData batch 1-3 foto dan menambahkan hasil ke urutan teratas daftar", async () => {
        // Arrange
        const existingItem = buildPublicationDTO({ id: "req-old" });
        const createdItem = buildPublicationDTO({ id: "req-new" });

        const fetchSpy = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(
                mockJsonResponse({
                    ok: true,
                    data: {
                        items: [existingItem],
                        total: 1,
                        page: 1,
                        limit: 10,
                        totalPages: 1,
                    },
                }),
            )
            .mockResolvedValueOnce(mockJsonResponse({ ok: true, data: createdItem }));

        const { result } = renderHook(() => usePublicationApi());

        await act(async () => {
            await result.current.fetchPublications();
        });

        const files = [
            makeImageFile("foto-1.jpg", "image/jpeg"),
            makeImageFile("foto-2.png", "image/png"),
        ];
        const submitted: { value: PublicationResponseDTO | null } = { value: null };

        // Act
        await act(async () => {
            submitted.value = await result.current.submitPublication({
                mosqueId: "mosque-1",
                chronology: validChronology,
                files,
            });
        });

        // Assert
        expect(submitted.value?.id).toBe("req-new");
        expect(result.current.publications.map((item) => item.id)).toEqual([
            "req-new",
            "req-old",
        ]);
        expect(result.current.pagination.total).toBe(2);

        const postCall = fetchSpy.mock.calls[1];
        expect(postCall?.[0]).toBe("/api/publications");
        expect(postCall?.[1]?.method).toBe("POST");
        expect(postCall?.[1]?.body).toBeInstanceOf(FormData);

        const sentFormData = postCall?.[1]?.body as FormData;
        expect(sentFormData.get("mosqueId")).toBe("mosque-1");
        expect(sentFormData.get("chronology")).toBe(validChronology);
        expect(sentFormData.getAll("files")).toHaveLength(2);
    });

    it("menolak keputusan DITOLAK di client-side jika alasan kurang dari 10 karakter", async () => {
        // Arrange
        const fetchSpy = vi.spyOn(globalThis, "fetch");
        const { result } = renderHook(() => usePublicationApi());
        const reviewed: { value: PublicationResponseDTO | null } = { value: null };

        // Act
        await act(async () => {
            reviewed.value = await result.current.reviewPublication("req-1", {
                decision: "DITOLAK",
                reviewNotes: "Kurang",
            });
        });

        // Assert
        expect(reviewed.value).toBeNull();
        expect(result.current.error).toBe(
            "Alasan penolakan wajib diisi minimal 10 karakter.",
        );
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("memperbarui status item di daftar dan selectedPublication setelah SuperAdmin review", async () => {
        // Arrange
        const pendingItem = buildPublicationDTO({
            id: "req-1",
            status: "MENUNGGU_PERSETUJUAN",
        });
        const approvedItem = buildPublicationDTO({
            id: "req-1",
            status: "DISETUJUI",
            slaState: "COMPLETED",
            reviewedById: "super-1",
            reviewedByName: "SuperAdmin",
            reviewedAt: "2026-12-08T14:00:00.000Z",
            reviewNotes: "Bukti foto dan kronologi telah sesuai.",
        });

        const fetchSpy = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(
                mockJsonResponse({
                    ok: true,
                    data: {
                        items: [pendingItem],
                        total: 1,
                        page: 1,
                        limit: 10,
                        totalPages: 1,
                    },
                }),
            )
            .mockResolvedValueOnce(mockJsonResponse({ ok: true, data: pendingItem }))
            .mockResolvedValueOnce(
                mockJsonResponse({ ok: true, data: approvedItem }),
            );

        const { result } = renderHook(() => usePublicationApi());

        await act(async () => {
            await result.current.fetchPublications();
            await result.current.fetchPublicationById("req-1");
        });

        const reviewed: { value: PublicationResponseDTO | null } = { value: null };

        // Act
        await act(async () => {
            reviewed.value = await result.current.reviewPublication("req-1", {
                decision: "DISETUJUI",
                reviewNotes: "Bukti foto dan kronologi telah sesuai.",
            });
        });

        // Assert
        expect(fetchSpy).toHaveBeenLastCalledWith(
            "/api/publications/req-1/review",
            {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify({
                    decision: "DISETUJUI",
                    reviewNotes: "Bukti foto dan kronologi telah sesuai.",
                }),
            },
        );
        expect(reviewed.value?.status).toBe("DISETUJUI");
        expect(result.current.publications[0]?.status).toBe("DISETUJUI");
        expect(result.current.selectedPublication?.status).toBe("DISETUJUI");
    });
});