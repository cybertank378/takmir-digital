import type { UserEntity } from "@/modules/users/domain/entities/UserEntity";
import type {
  AccountDashboardStats,
  DomainAccountStatus,
  DomainUserRole,
  PublicUserDTO,
  UserFilters,
} from "@/modules/users/domain/types/UserTypes";

export interface CreateUserPersistenceInput {
  readonly name: string;
  readonly email: string;
  readonly username: string;
  readonly phone: string | null;
  readonly passwordHash: string;
  readonly role: DomainUserRole;
  readonly status: DomainAccountStatus;
  readonly mosqueId: string | null;
  readonly districtCode?: string | null;
  readonly emailVerifiedAt: Date | null;
}

export interface UserRepositoryPort {
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findByUsername(username: string): Promise<UserEntity | null>;
  findByEmailOrUsername(identifier: string): Promise<UserEntity | null>;
  findMany(filters: UserFilters): Promise<readonly PublicUserDTO[]>;
  countMany?(filters: UserFilters): Promise<number>;
  getDashboardStats(): Promise<AccountDashboardStats>;
  create(input: CreateUserPersistenceInput): Promise<UserEntity>;
  update(user: UserEntity): Promise<UserEntity>;
  delete(id: string): Promise<void>;
  updateLastLogin(userId: string, loggedInAt: Date): Promise<void>;
  /**
   * Atomically increments `sessionVersion` and updates `lastLoginAt`,
   * invalidating any previously issued session tokens (single active session).
   */
  rotateSessionOnLogin(userId: string, loggedInAt: Date): Promise<number>;
  /**
   * Atomically increments `sessionVersion` so all active sessions for the user
   * across all devices are immediately invalidated.
   */
  incrementSessionVersion(userId: string): Promise<number>;
  mosqueExists(mosqueId: string): Promise<boolean>;
  districtExists(districtCode: string): Promise<boolean>;
}
