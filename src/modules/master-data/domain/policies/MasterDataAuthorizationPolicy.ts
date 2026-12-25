import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

const MASTER_DATA_READ_ROLES = [UserRole.SUPER_ADMIN, UserRole.ADMIN_LTMNU] as const;
const MASTER_DATA_WRITE_ROLES = [UserRole.SUPER_ADMIN] as const;

export function canRead(role: DomainUserRole): boolean {
  return role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN_LTMNU;
}

export function canModify(role: DomainUserRole): boolean {
  return role === UserRole.SUPER_ADMIN;
}

export function authorizeMasterDataRead(
  actor: AuthenticatedActor | null,
): Result<AuthenticatedActor, DomainError> {
  return assertRole(actor, MASTER_DATA_READ_ROLES);
}

export function authorizeMasterDataWrite(
  actor: AuthenticatedActor | null,
): Result<AuthenticatedActor, DomainError> {
  return assertRole(actor, MASTER_DATA_WRITE_ROLES);
}
