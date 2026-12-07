import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
  assertRole,
} from "@/security/Permissions";

export function authorizeBrandingSubmission(
  actor: AuthenticatedActor | null,
  mosqueId: string,
): Result<AuthenticatedActor, DomainError> {
  const auth = assertAuthenticated(actor);
  if (!auth.ok) return auth;
  return assertMosqueOwnership(auth.value, mosqueId);
}

export function authorizeBrandingProcessing(
  actor: AuthenticatedActor | null,
): Result<AuthenticatedActor, DomainError> {
  return assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
}
