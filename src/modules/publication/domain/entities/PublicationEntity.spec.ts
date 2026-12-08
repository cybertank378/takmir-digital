import { describe, expect, it } from "vitest";
import {
    PUBLICATION_RULES,
    PublicationEntity,
} from "@/modules/publication/domain/entities/PublicationEntity";

describe("PublicationEntity", () => {
    const validChronology =
        "Tim LTMNU telah melakukan verifikasi faktual ke lokasi masjid dan memeriksa berkas takmir.";

    describe("createNew", () => {
        it("berhasil membuat entitas baru dengan trim kronologi, status awal MENUNGGU_PERSETUJUAN, dan SLA +24 jam", () => {
            // Arrange
            const submittedAt = new Date("2026-12-08T08:30:00.000Z");

            // Act
            const result = PublicationEntity.createNew({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology: `   ${validChronology}   `,
                evidenceCount: 2,
                submittedAt,
            });

            // Assert
            expect(result.ok).toBe(true);
            if (!result.ok) return;

            expect(result.value.mosqueId).toBe("mosque-1");
            expect(result.value.submittedById).toBe("admin-1");
            expect(result.value.chronology).toBe(validChronology);
            expect(result.value.status).toBe("MENUNGGU_PERSETUJUAN");
            expect(result.value.sla.submittedAt).toEqual(submittedAt);
            expect(result.value.sla.dueAt.toISOString()).toBe(
                "2026-12-09T08:30:00.000Z",
            );
        });

        it("memvalidasi batas panjang kronologi (minimal 20 dan maksimal 3000 karakter setelah trim)", () => {
            // Arrange
            const exactMin = "A".repeat(PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH);
            const belowMin = "A".repeat(PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH - 1);
            const exactMax = "B".repeat(PUBLICATION_RULES.MAX_CHRONOLOGY_LENGTH);
            const aboveMax = "B".repeat(PUBLICATION_RULES.MAX_CHRONOLOGY_LENGTH + 1);
            const onlySpaces = " ".repeat(25);

            // Act
            const okMin = PublicationEntity.createNew({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology: exactMin,
                evidenceCount: 1,
            });
            const failMin = PublicationEntity.createNew({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology: belowMin,
                evidenceCount: 1,
            });
            const okMax = PublicationEntity.createNew({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology: exactMax,
                evidenceCount: 1,
            });
            const failMax = PublicationEntity.createNew({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology: aboveMax,
                evidenceCount: 1,
            });
            const failSpaces = PublicationEntity.createNew({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology: onlySpaces,
                evidenceCount: 1,
            });

            // Assert
            expect(okMin.ok).toBe(true);
            expect(okMax.ok).toBe(true);
            expect(failMin.ok).toBe(false);
            if (!failMin.ok) {
                expect(failMin.error.code).toBe("VALIDATION_ERROR");
                expect(failMin.error.statusCode).toBe(400);
            }
            expect(failMax.ok).toBe(false);
            expect(failSpaces.ok).toBe(false);
        });

        it("memvalidasi jumlah bukti foto wajib antara 1 hingga 3 gambar", () => {
            // Arrange & Act
            const zero = PublicationEntity.createNew({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology: validChronology,
                evidenceCount: 0,
            });
            const one = PublicationEntity.createNew({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology: validChronology,
                evidenceCount: 1,
            });
            const three = PublicationEntity.createNew({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology: validChronology,
                evidenceCount: 3,
            });
            const four = PublicationEntity.createNew({
                mosqueId: "mosque-1",
                submittedById: "admin-1",
                chronology: validChronology,
                evidenceCount: 4,
            });

            // Assert
            expect(zero.ok).toBe(false);
            if (!zero.ok) {
                expect(zero.error.code).toBe("VALIDATION_ERROR");
                expect(zero.error.statusCode).toBe(400);
            }
            expect(one.ok).toBe(true);
            expect(three.ok).toBe(true);
            expect(four.ok).toBe(false);
        });
    });

    describe("validateReviewTransition", () => {
        it("mengizinkan persetujuan (DISETUJUI) dari status MENUNGGU_PERSETUJUAN tanpa catatan wajib", () => {
            // Arrange & Act
            const withoutNotes = PublicationEntity.validateReviewTransition(
                "MENUNGGU_PERSETUJUAN",
                "DISETUJUI",
            );
            const withNullNotes = PublicationEntity.validateReviewTransition(
                "MENUNGGU_PERSETUJUAN",
                "DISETUJUI",
                null,
            );

            // Assert
            expect(withoutNotes.ok).toBe(true);
            expect(withNullNotes.ok).toBe(true);
        });

        it("mewajibkan alasan penolakan minimal 10 karakter setelah trim saat keputusan DITOLAK", () => {
            // Arrange & Act
            const missingNotes = PublicationEntity.validateReviewTransition(
                "MENUNGGU_PERSETUJUAN",
                "DITOLAK",
            );
            const shortNotes = PublicationEntity.validateReviewTransition(
                "MENUNGGU_PERSETUJUAN",
                "DITOLAK",
                "   123456789   ",
            );
            const exactTenChars = PublicationEntity.validateReviewTransition(
                "MENUNGGU_PERSETUJUAN",
                "DITOLAK",
                "   1234567890   ",
            );

            // Assert
            expect(missingNotes.ok).toBe(false);
            expect(shortNotes.ok).toBe(false);
            if (!shortNotes.ok) {
                expect(shortNotes.error.code).toBe("VALIDATION_ERROR");
                expect(shortNotes.error.statusCode).toBe(400);
            }
            expect(exactTenChars.ok).toBe(true);
        });

        it("menolak review dengan CONFLICT (409) jika status pengajuan bukan MENUNGGU_PERSETUJUAN", () => {
            // Arrange & Act
            const alreadyApproved = PublicationEntity.validateReviewTransition(
                "DISETUJUI",
                "DITOLAK",
                "Alasan penolakan yang sudah memenuhi panjang minimal.",
            );
            const alreadyRejected = PublicationEntity.validateReviewTransition(
                "DITOLAK",
                "DISETUJUI",
            );
            const notSubmitted = PublicationEntity.validateReviewTransition(
                "BELUM_DIAJUKAN",
                "DISETUJUI",
            );

            // Assert
            expect(alreadyApproved.ok).toBe(false);
            if (!alreadyApproved.ok) {
                expect(alreadyApproved.error.code).toBe("CONFLICT");
                expect(alreadyApproved.error.statusCode).toBe(409);
            }
            expect(alreadyRejected.ok).toBe(false);
            expect(notSubmitted.ok).toBe(false);
        });
    });
});