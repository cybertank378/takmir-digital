import type { SessionPayload } from "@/modules/auth/domain/types/AuthTypes";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export function toSessionTokenPayload(user: {
  readonly id: string;
  readonly role: DomainUserRole;
  readonly mosqueId: string | null;
  readonly sessionVersion: number;
}): SessionPayload {
  return {
    userId: user.id,
    role: user.role,
    mosqueId: user.mosqueId,
    sessionVersion: user.sessionVersion,
  };
}
