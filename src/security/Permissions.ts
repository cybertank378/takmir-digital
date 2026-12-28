import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, ForbiddenError, UnauthorizedError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { canAccess } from "@/security/fieldGuard";
import type { Permission } from "@/security/rbacConfig";

export type { Permission };

export interface AuthenticatedActor {
  readonly userId: string;
  readonly role: DomainUserRole;
  readonly mosqueId: string | null;
  readonly districtCode?: string | null;
  readonly districtName?: string | null;
  readonly sessionVersion: number;
  readonly name: string;
  readonly email: string;
  readonly avatar?: string | null;
}

export function assertAuthenticated(
  actor: AuthenticatedActor | null,
): Result<AuthenticatedActor, DomainError> {
  if (!actor) {
    return err(new UnauthorizedError("Sesi tidak valid atau telah berakhir."));
  }
  return ok(actor);
}

export function assertRole(
  actor: AuthenticatedActor | null,
  allowedRoles: readonly DomainUserRole[],
): Result<AuthenticatedActor, DomainError> {
  const authResult = assertAuthenticated(actor);
  if (!authResult.ok) {
    return authResult;
  }

  if (!allowedRoles.includes(authResult.value.role)) {
    return err(new ForbiddenError("Anda tidak memiliki hak akses untuk tindakan ini."));
  }

  return ok(authResult.value);
}

export function assertPermission(
  actor: AuthenticatedActor | null,
  permission: Permission,
): Result<AuthenticatedActor, DomainError> {
  const authResult = assertAuthenticated(actor);
  if (!authResult.ok) {
    return authResult;
  }

  if (!canAccess(authResult.value.role, permission)) {
    return err(new ForbiddenError("Anda tidak memiliki izin untuk tindakan ini."));
  }

  return ok(authResult.value);
}

export function assertMosqueOwnership(
  actor: AuthenticatedActor,
  targetMosqueId: string,
): Result<AuthenticatedActor, DomainError> {
  if (actor.role === UserRole.ADMIN_LTMNU || actor.role === UserRole.SUPER_ADMIN) {
    return ok(actor);
  }

  if (actor.mosqueId !== targetMosqueId) {
    return err(new ForbiddenError("Anda tidak berhak mengakses data masjid lain."));
  }

  return ok(actor);
}

export function resolveAdminDistrictScope(
  actor: AuthenticatedActor,
  actionLabel?: string,
): Result<string | undefined, DomainError> {
  if (actor.role === UserRole.SUPER_ADMIN) {
    return ok(undefined);
  }

  if (actor.role === UserRole.ADMIN_LTMNU) {
    const code = actor.districtCode?.trim();
    if (!code) {
      return err(
        new ForbiddenError(
          actionLabel
            ? `Akun Admin LTMNU belum memiliki kecamatan tanggung jawab untuk ${actionLabel}.`
            : "Akun Admin LTMNU belum memiliki kecamatan tanggung jawab.",
        ),
      );
    }
    return ok(code);
  }

  return ok(undefined);
}

export function assertDistrictScope(
  actor: AuthenticatedActor,
  targetDistrictCode: string | null | undefined,
  actionLabel?: string,
): Result<AuthenticatedActor, DomainError> {
  if (actor.role === UserRole.SUPER_ADMIN) {
    return ok(actor);
  }

  if (actor.role === UserRole.ADMIN_LTMNU) {
    const actorDistrict = actor.districtCode?.trim();
    if (!actorDistrict) {
      return err(
        new ForbiddenError(
          actionLabel
            ? `Akun Admin LTMNU belum memiliki kecamatan tanggung jawab untuk ${actionLabel}.`
            : "Akun Admin LTMNU belum memiliki kecamatan tanggung jawab.",
        ),
      );
    }
    if (!targetDistrictCode || targetDistrictCode.trim() !== actorDistrict) {
      return err(
        new ForbiddenError(
          actionLabel
            ? `Akses ditolak: Anda hanya dapat ${actionLabel} di kecamatan tanggung jawab Anda.`
            : "Anda hanya dapat mengakses atau memproses data di kecamatan tanggung jawab Anda.",
        ),
      );
    }
  }

  return ok(actor);
}

export function assertMosqueInAdminScope(
  actor: { readonly role: DomainUserRole; readonly districtCode?: string | null },
  mosque: { readonly districtCode?: string | null },
  actionLabel?: string,
): Result<void, DomainError> {
  if (actor.role !== UserRole.ADMIN_LTMNU) {
    return ok(undefined);
  }

  const actorDistrict = actor.districtCode?.trim();
  if (!actorDistrict) {
    return err(
      new ForbiddenError(
        actionLabel
          ? `Akun Admin LTMNU belum memiliki kecamatan tanggung jawab untuk ${actionLabel}.`
          : "Akun Admin LTMNU belum memiliki kecamatan tanggung jawab.",
      ),
    );
  }

  const mosqueDistrict = mosque.districtCode?.trim();
  if (!mosqueDistrict || mosqueDistrict !== actorDistrict) {
    return err(
      new ForbiddenError(
        actionLabel
          ? `Akses ditolak: Anda hanya dapat ${actionLabel} untuk masjid di kecamatan tanggung jawab Anda.`
          : "Anda hanya dapat mengakses atau memproses masjid di kecamatan tanggung jawab Anda.",
      ),
    );
  }

  return ok(undefined);
}
