import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";
import type { DomainVerificationStatus } from "@/modules/mosques/domain/types/MosqueTypes";

export type AdminRecommendationDecision = "DIREKOMENDASIKAN" | "PERLU_REVISI";
export type SuperAdminVerificationDecision = "TERVERIFIKASI" | "PERLU_REVISI" | "DITOLAK";

const START_REVIEW_ALLOWED_FROM: readonly DomainVerificationStatus[] = ["DIAJUKAN", "PERLU_REVISI"];

export function canStartReview(
  fromStatus: DomainVerificationStatus,
): Result<"DALAM_PEMERIKSAAN", ValidationError> {
  if (!START_REVIEW_ALLOWED_FROM.includes(fromStatus)) {
    return err(
      new ValidationError(
        `Tidak dapat memulai pemeriksaan dari status ${fromStatus}. Status harus DIAJUKAN atau PERLU_REVISI.`,
      ),
    );
  }
  return ok("DALAM_PEMERIKSAAN");
}

export function canSubmitAdminRecommendation(
  fromStatus: DomainVerificationStatus,
  toStatus: AdminRecommendationDecision,
  notes: string,
): Result<AdminRecommendationDecision, ValidationError> {
  if (fromStatus !== "DALAM_PEMERIKSAAN") {
    return err(
      new ValidationError(
        `Rekomendasi Admin LTMNU hanya dapat dikirim jika status DALAM_PEMERIKSAAN (status saat ini: ${fromStatus}).`,
      ),
    );
  }

  if (!notes.trim()) {
    return err(
      new ValidationError("Catatan pemeriksaan Admin LTMNU wajib diisi.", {
        notes: ["Tuliskan catatan hasil pemeriksaan"],
      }),
    );
  }

  return ok(toStatus);
}

export function canSuperAdminDecideVerification(
  fromStatus: DomainVerificationStatus,
  toStatus: SuperAdminVerificationDecision,
  notes: string,
): Result<SuperAdminVerificationDecision, ValidationError> {
  if (fromStatus !== "DIREKOMENDASIKAN") {
    return err(
      new ValidationError(
        `Persetujuan akhir Super Admin hanya dapat dilakukan jika status DIREKOMENDASIKAN (status saat ini: ${fromStatus}).`,
      ),
    );
  }

  if ((toStatus === "PERLU_REVISI" || toStatus === "DITOLAK") && !notes.trim()) {
    return err(
      new ValidationError(`Alasan wajib diisi saat menetapkan keputusan ${toStatus}.`, {
        notes: ["Alasan revisi/penolakan wajib diisi"],
      }),
    );
  }

  return ok(toStatus);
}
