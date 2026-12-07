import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";
import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import type {
  DomainPublicationStatus,
  DomainVerificationStatus,
} from "@/modules/mosques/domain/types/MosqueTypes";

export type PublicationDecision = "DISETUJUI" | "DITOLAK";

export function canRequestPublication(
  verificationStatus: DomainVerificationStatus,
  publicationStatus: DomainPublicationStatus,
): Result<typeof PublicationStatus.MENUNGGU_PERSETUJUAN, ValidationError> {
  if (verificationStatus !== VerificationStatus.TERVERIFIKASI) {
    return err(
      new ValidationError(
        `Pengajuan izin publikasi hanya dapat dilakukan setelah data masjid TERVERIFIKASI (status saat ini: ${verificationStatus}).`,
      ),
    );
  }

  if (publicationStatus === PublicationStatus.DISETUJUI) {
    return err(new ValidationError("Izin publikasi masjid sudah disetujui."));
  }

  if (publicationStatus === PublicationStatus.MENUNGGU_PERSETUJUAN) {
    return err(
      new ValidationError("Pengajuan izin publikasi sedang menunggu persetujuan Super Admin."),
    );
  }

  return ok(PublicationStatus.MENUNGGU_PERSETUJUAN);
}

export function canDecidePublication(
  verificationStatus: DomainVerificationStatus,
  decision: PublicationDecision,
  notes: string,
): Result<PublicationDecision, ValidationError> {
  if (verificationStatus !== VerificationStatus.TERVERIFIKASI) {
    return err(
      new ValidationError(
        `Hanya masjid berstatus TERVERIFIKASI yang dapat diputuskan publikasinya (status saat ini: ${verificationStatus}).`,
      ),
    );
  }

  if (!notes.trim()) {
    return err(
      new ValidationError("Catatan keputusan publikasi wajib diisi.", {
        notes: ["Tuliskan catatan keputusan publikasi"],
      }),
    );
  }

  return ok(decision);
}
