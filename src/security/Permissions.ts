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
