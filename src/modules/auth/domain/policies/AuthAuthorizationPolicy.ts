import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { type AuthenticatedActor, assertAuthenticated } from "@/security/Permissions";

export function authorizeAuthenticatedSession(
  actor: AuthenticatedActor | null,
): Result<AuthenticatedActor, DomainError> {
  return assertAuthenticated(actor);
}
