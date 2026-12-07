import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export function authorizeFacilityAccess(
  actor: AuthenticatedActor | null,
  mosqueId: string,
): Result<AuthenticatedActor, DomainError> {
  const auth = assertAuthenticated(actor);
  if (!auth.ok) return auth;
  return assertMosqueOwnership(auth.value, mosqueId);
}
