import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { PublicationStatus } from "@/libs/enums";
import { PublicationSla } from "@/modules/publication/domain/value-objects/PublicationSla";

export const PUBLICATION_RULES = {
    MIN_EVIDENCES: 1,
    MAX_EVIDENCES: 3,
    MIN_CHRONOLOGY_LENGTH: 20,
    MAX_CHRONOLOGY_LENGTH: 3000,
    MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024,
    ALLOWED_MIME_TYPES: ["image/jpeg", "image/png", "image/webp"] as const,
} as const;

export interface CreatePublicationEntityProps {
    readonly mosqueId: string;
    readonly submittedById: string;
    readonly chronology: string;
    readonly evidenceCount: number;
    readonly submittedAt?: Date;
}

export class PublicationEntity {
    private constructor(
        public readonly mosqueId: string,
        public readonly submittedById: string,
        public readonly chronology: string,
        public readonly status: PublicationStatus,
        public readonly sla: PublicationSla,
    ) { }

    static createNew(
        props: CreatePublicationEntityProps,
    ): Result<PublicationEntity, DomainError> {
        const trimmedChronology = props.chronology.trim();

        if (trimmedChronology.length < PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH) {
            return err(
                new DomainError(
                    "VALIDATION_ERROR",
                    `Deskripsi kronologi minimal ${PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH} karakter.`,
                    400,
                ),
            );
        }

        if (trimmedChronology.length > PUBLICATION_RULES.MAX_CHRONOLOGY_LENGTH) {
            return err(
                new DomainError(
                    "VALIDATION_ERROR",
                    `Deskripsi kronologi maksimal ${PUBLICATION_RULES.MAX_CHRONOLOGY_LENGTH} karakter.`,
                    400,
                ),
            );
        }

        if (
            props.evidenceCount < PUBLICATION_RULES.MIN_EVIDENCES ||
            props.evidenceCount > PUBLICATION_RULES.MAX_EVIDENCES
        ) {
            return err(
                new DomainError(
                    "VALIDATION_ERROR",
                    `Bukti foto wajib berjumlah minimal ${PUBLICATION_RULES.MIN_EVIDENCES} dan maksimal ${PUBLICATION_RULES.MAX_EVIDENCES} gambar.`,
                    400,
                ),
            );
        }

        const sla = PublicationSla.createFromSubmission(props.submittedAt);

        return ok(
            new PublicationEntity(
                props.mosqueId,
                props.submittedById,
                trimmedChronology,
                "MENUNGGU_PERSETUJUAN",
                sla,
            ),
        );
    }

    static validateReviewTransition(
        currentStatus: PublicationStatus,
        decision: "DISETUJUI" | "DITOLAK",
        reviewNotes?: string | null,
    ): Result<void, DomainError> {
        if (currentStatus !== "MENUNGGU_PERSETUJUAN") {
            return err(
                new DomainError(
                    "CONFLICT",
                    "Pengajuan publikasi ini sudah diproses sebelumnya.",
                    409,
                ),
            );
        }

        if (decision === "DITOLAK" && (!reviewNotes || reviewNotes.trim().length < 10)) {
            return err(
                new DomainError(
                    "VALIDATION_ERROR",
                    "Alasan penolakan wajib diisi minimal 10 karakter.",
                    400,
                ),
            );
        }

        return ok(undefined);
    }
}