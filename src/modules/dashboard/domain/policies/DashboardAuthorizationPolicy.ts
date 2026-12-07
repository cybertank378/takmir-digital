import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

export function authorizeAdminDashboard(
  actor: AuthenticatedActor | null,
): Result<AuthenticatedActor, DomainError> {
  return assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
}
