import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { PapanisasiActor } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";
import { canAccess } from "@/security/fieldGuard";

export function assertCanReadPapanisasi(
  actor: PapanisasiActor,
): Result<true, DomainError> {
  if (!canAccess(actor.role, "mosque:papanisasi:read")) {
    return err(
      new DomainError(
        "FORBIDDEN",
        "Hanya Admin LTMNU dan Super Admin yang dapat melihat data pengajuan papanisasi.",
        403,
      ),
    );
  }
  return ok(true);
}

export function assertCanCreatePapanisasi(
  actor: PapanisasiActor,
): Result<true, DomainError> {
  if (!canAccess(actor.role, "mosque:papanisasi:create")) {
    return err(
      new DomainError(
        "FORBIDDEN",
        "Hanya Admin LTMNU yang dapat mengajukan papanisasi masjid.",
        403,
      ),
    );
  }
  return ok(true);
}

export function assertCanApprovePapanisasi(
  actor: PapanisasiActor,
): Result<true, DomainError> {
  if (!canAccess(actor.role, "mosque:papanisasi:approve")) {
    return err(
      new DomainError(
        "FORBIDDEN",
        "Hanya Super Admin yang berwenang memproses persetujuan papanisasi.",
        403,
      ),
    );
  }
  return ok(true);
}

export function assertCanViewPapanisasiPhoto(
  actor: PapanisasiActor,
  mosqueId?: string,
): Result<true, DomainError> {
  if (actor.role === UserRole.SUPER_ADMIN || actor.role === UserRole.ADMIN_LTMNU) {
    return ok(true);
  }
  if (actor.role === UserRole.PENGURUS_MASJID && mosqueId && actor.mosqueId === mosqueId) {
    return ok(true);
  }
  return err(
    new DomainError("FORBIDDEN", "Anda tidak memiliki izin mengakses foto papanisasi ini.", 403),
  );
}
