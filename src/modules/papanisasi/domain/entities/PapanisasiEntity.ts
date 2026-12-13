import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { PapanisasiStatus } from "@/libs/enums";
import type { PapanisasiReviewDecision } from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";

export const PAPANISASI_RULES = {
  MIN_PHOTOS: 1,
  MAX_PHOTOS: 3,
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024,
  MIN_DESCRIPTION_LENGTH: 10,
  MAX_DESCRIPTION_LENGTH: 1_500,
  MIN_REVIEW_NOTES_LENGTH: 5,
  ALLOWED_MIME_TYPES: ["image/jpeg", "image/png", "image/webp"] as const,
} as const;

export interface NewPapanisasiProps {
  readonly mosqueId: string;
  readonly submittedById: string;
  readonly positionDescription: string;
  readonly status: PapanisasiStatus;
  readonly submittedAt: Date;
}

export class PapanisasiEntity {
  private constructor(private readonly props: NewPapanisasiProps) {}

  static createNew(input: {
    readonly mosqueId: string;
    readonly submittedById: string;
    readonly positionDescription: string;
    readonly photoCount: number;
    readonly now?: Date;
  }): Result<PapanisasiEntity, DomainError> {
    const description = input.positionDescription.trim();

    if (!input.mosqueId.trim()) {
      return err(new DomainError("VALIDATION_ERROR", "Masjid wajib dipilih.", 400));
    }

    if (description.length < PAPANISASI_RULES.MIN_DESCRIPTION_LENGTH) {
      return err(
        new DomainError(
          "VALIDATION_ERROR",
          `Keterangan posisi penempatan plang minimal ${PAPANISASI_RULES.MIN_DESCRIPTION_LENGTH} karakter.`,
          400,
        ),
      );
    }

    if (description.length > PAPANISASI_RULES.MAX_DESCRIPTION_LENGTH) {
      return err(
        new DomainError(
          "VALIDATION_ERROR",
          `Keterangan posisi penempatan plang maksimal ${PAPANISASI_RULES.MAX_DESCRIPTION_LENGTH} karakter.`,
          400,
        ),
      );
    }

    if (input.photoCount < PAPANISASI_RULES.MIN_PHOTOS) {
      return err(
        new DomainError(
          "VALIDATION_ERROR",
          "Wajib mengunggah minimal 1 foto posisi penempatan plang masjid.",
          400,
        ),
      );
    }

    if (input.photoCount > PAPANISASI_RULES.MAX_PHOTOS) {
      return err(
        new DomainError(
          "VALIDATION_ERROR",
          `Maksimal ${PAPANISASI_RULES.MAX_PHOTOS} foto posisi penempatan plang yang dapat diunggah.`,
          400,
        ),
      );
    }

    return ok(
      new PapanisasiEntity({
        mosqueId: input.mosqueId.trim(),
        submittedById: input.submittedById.trim(),
        positionDescription: description,
        status: "MENUNGGU_PERSETUJUAN",
        submittedAt: input.now ?? new Date(),
      }),
    );
  }

  static validateReviewTransition(
    currentStatus: PapanisasiStatus,
    decision: PapanisasiReviewDecision,
    reviewNotes?: string,
  ): Result<true, DomainError> {
    if (currentStatus !== "MENUNGGU_PERSETUJUAN" && currentStatus !== "PERLU_REVISI") {
      return err(
        new DomainError(
          "CONFLICT",
          "Pengajuan papanisasi ini sudah selesai diproses sebelumnya.",
          409,
        ),
      );
    }

    if (decision === "PERLU_REVISI" || decision === "DITOLAK") {
      const notes = reviewNotes?.trim() ?? "";
      if (notes.length < PAPANISASI_RULES.MIN_REVIEW_NOTES_LENGTH) {
        return err(
          new DomainError(
            "VALIDATION_ERROR",
            `Catatan wajib diisi minimal ${PAPANISASI_RULES.MIN_REVIEW_NOTES_LENGTH} karakter untuk keputusan ${decision === "PERLU_REVISI" ? "revisi" : "penolakan"}.`,
            400,
          ),
        );
      }
    }

    return ok(true);
  }

  get mosqueId(): string {
    return this.props.mosqueId;
  }

  get submittedById(): string {
    return this.props.submittedById;
  }

  get positionDescription(): string {
    return this.props.positionDescription;
  }

  get status(): PapanisasiStatus {
    return this.props.status;
  }

  get submittedAt(): Date {
    return this.props.submittedAt;
  }
}
