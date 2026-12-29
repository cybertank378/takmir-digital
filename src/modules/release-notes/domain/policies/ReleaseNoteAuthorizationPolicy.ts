import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, ForbiddenError, UnauthorizedError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import type { AuthenticatedActor } from "@/security/Permissions";

export function canReadLatest(role: DomainUserRole): boolean {
  return (
    role === UserRole.SUPER_ADMIN ||
    role === UserRole.ADMIN_LTMNU ||
    role === UserRole.PENGURUS_MASJID
  );
}

export function canManage(role: DomainUserRole): boolean {
  return role === UserRole.SUPER_ADMIN;
}

export function assertCanReadLatest(
  actor: AuthenticatedActor | null,
): Result<AuthenticatedActor, DomainError> {
  if (!actor) {
    return err(new UnauthorizedError("Sesi tidak valid atau telah berakhir."));
  }
  if (!canReadLatest(actor.role)) {
    return err(new ForbiddenError("Anda tidak memiliki izin melihat catatan rilis."));
  }
  return ok(actor);
}

export function assertCanManage(
  actor: AuthenticatedActor | null,
): Result<AuthenticatedActor, DomainError> {
  if (!actor) {
    return err(new UnauthorizedError("Sesi tidak valid atau telah berakhir."));
  }
  if (!canManage(actor.role)) {
    return err(
      new ForbiddenError("Hanya Super Admin yang berwenang mengelola catatan rilis aplikasi."),
    );
  }
  return ok(actor);
}
