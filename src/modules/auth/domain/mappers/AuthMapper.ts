import type {
  AuthRegistrationUserRow,
  AuthTokenRow,
} from "@/modules/auth/domain/builders/AuthQueryBuilder";
import { AuthTokenEntity } from "@/modules/auth/domain/entities/AuthTokenEntity";
import type { SessionPayload } from "@/modules/auth/domain/types/AuthTypes";
import { UserEntity } from "@/modules/users/domain/entities/UserEntity";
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

export function mapAuthTokenRowToEntity(row: AuthTokenRow): AuthTokenEntity {
  return AuthTokenEntity.reconstitute(row.id, {
    userId: row.userId,
    type: row.type,
    tokenHash: row.tokenHash,
    expiresAt: row.expiresAt,
    attempts: row.attempts,
    lockUntil: row.lockUntil,
    consumedAt: row.consumedAt,
    createdAt: row.createdAt,
  });
}

export function mapRegistrationUserRowToEntity(
  userRow: AuthRegistrationUserRow,
  mosqueName: string,
): UserEntity {
  return UserEntity.reconstitute(userRow.id, {
    name: userRow.name,
    email: userRow.email,
    username: userRow.username,
    phone: userRow.phone,
    passwordHash: userRow.passwordHash,
    role: userRow.role,
    status: userRow.status,
    sessionVersion: userRow.sessionVersion,
    mosqueId: userRow.mosqueId,
    mosqueName,
    emailVerifiedAt: userRow.emailVerifiedAt,
    lastLoginAt: userRow.lastLoginAt,
    createdAt: userRow.createdAt,
    updatedAt: userRow.updatedAt,
  });
}
