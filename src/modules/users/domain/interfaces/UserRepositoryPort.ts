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
  readonly emailVerifiedAt: Date | null;
}

export interface UserRepositoryPort {
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findByUsername(username: string): Promise<UserEntity | null>;
  findByEmailOrUsername(identifier: string): Promise<UserEntity | null>;
  findMany(filters: UserFilters): Promise<readonly PublicUserDTO[]>;
  getDashboardStats(): Promise<AccountDashboardStats>;
  create(input: CreateUserPersistenceInput): Promise<UserEntity>;
  update(user: UserEntity): Promise<UserEntity>;
  delete(id: string): Promise<void>;
  updateLastLogin(userId: string, loggedInAt: Date): Promise<void>;
  mosqueExists(mosqueId: string): Promise<boolean>;
}