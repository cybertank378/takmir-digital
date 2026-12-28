import { type AccountStatus, UserRole } from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import {
  buildCountManyUsersArgs,
  buildCountOtherMosqueUsersArgs,
  buildCreateUserArgs,
  buildDeleteMosqueByIdArgs,
  buildDeleteUserArgs,
  buildDistrictExistsCountArgs,
  buildFindManyUsersArgs,
  buildFindUserByEmailArgs,
  buildFindUserByEmailOrUsernameArgs,
  buildFindUserByIdArgs,
  buildFindUserByUsernameArgs,
  buildFindUserDeletionContextArgs,
  buildFindUserSessionAuthArgs,
  buildIncrementSessionVersionArgs,
  buildMosqueExistsCountArgs,
  buildRotateSessionOnLoginArgs,
  buildUpdateLastLoginArgs,
  buildUpdateUserArgs,
  buildUserRoleGroupArgs,
} from "@/modules/users/domain/builders/UserQueryBuilder";
import type { UserEntity } from "@/modules/users/domain/entities/UserEntity";
import type {
  CreateUserPersistenceInput,
  UserRepositoryPort,
} from "@/modules/users/domain/interfaces/UserRepositoryPort";
import {
  mapUserPublicRowToDTO,
  mapUserRoleGroupToStats,
  mapUserRowToEntity,
} from "@/modules/users/domain/mappers/UserMapper";
import type {
  AccountDashboardStats,
  PublicUserDTO,
  UserFilters,
} from "@/modules/users/domain/types/UserTypes";

export class PrismaUserRepository implements UserRepositoryPort {
  async findSessionAuthById(id: string): Promise<{
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly avatar: string | null;
    readonly role: UserRole;
    readonly status: AccountStatus;
    readonly mosqueId: string | null;
    readonly districtCode: string | null;
    readonly district: { readonly name: string } | null;
    readonly sessionVersion: number;
  } | null> {
    return prisma.user.findUnique(buildFindUserSessionAuthArgs(id));
  }

  async findById(id: string): Promise<UserEntity | null> {
    const row = await prisma.user.findUnique(buildFindUserByIdArgs(id));
    return row ? mapUserRowToEntity(row) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const row = await prisma.user.findFirst(buildFindUserByEmailArgs(email));
    return row ? mapUserRowToEntity(row) : null;
  }

  async findByUsername(username: string): Promise<UserEntity | null> {
    const row = await prisma.user.findFirst(buildFindUserByUsernameArgs(username));
    return row ? mapUserRowToEntity(row) : null;
  }

  async findByEmailOrUsername(identifier: string): Promise<UserEntity | null> {
    const row = await prisma.user.findFirst(buildFindUserByEmailOrUsernameArgs(identifier));
    return row ? mapUserRowToEntity(row) : null;
  }

  async findMany(filters: UserFilters): Promise<readonly PublicUserDTO[]> {
    const rows = await prisma.user.findMany(buildFindManyUsersArgs(filters));
    return rows.map(mapUserPublicRowToDTO);
  }

  async countMany(filters: UserFilters): Promise<number> {
    return prisma.user.count(buildCountManyUsersArgs(filters));
  }

  async getDashboardStats(): Promise<AccountDashboardStats> {
    const grouped = await prisma.user.groupBy(buildUserRoleGroupArgs());
    return mapUserRoleGroupToStats(grouped);
  }

  async create(input: CreateUserPersistenceInput): Promise<UserEntity> {
    const row = await prisma.user.create(buildCreateUserArgs(input));
    return mapUserRowToEntity(row);
  }

  async update(user: UserEntity): Promise<UserEntity> {
    const row = await prisma.user.update(buildUpdateUserArgs(user));
    return mapUserRowToEntity(row);
  }

  async delete(id: string): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const target = await tx.user.findUnique(buildFindUserDeletionContextArgs(id));
      if (!target) {
        return;
      }

      if (target.role === UserRole.PENGURUS_MASJID && target.mosqueId) {
        const otherUsersCount = await tx.user.count(
          buildCountOtherMosqueUsersArgs(target.mosqueId, target.id),
        );
        if (otherUsersCount === 0) {
          await tx.mosque.delete(buildDeleteMosqueByIdArgs(target.mosqueId));
        }
      }

      await tx.user.delete(buildDeleteUserArgs(id));
    });
  }

  async updateLastLogin(userId: string, loggedInAt: Date): Promise<void> {
    await prisma.user.update(buildUpdateLastLoginArgs(userId, loggedInAt));
  }

  async rotateSessionOnLogin(userId: string, loggedInAt: Date): Promise<number> {
    const updated = await prisma.user.update(buildRotateSessionOnLoginArgs(userId, loggedInAt));
    return updated.sessionVersion;
  }

  async incrementSessionVersion(userId: string): Promise<number> {
    const updated = await prisma.user.update(buildIncrementSessionVersionArgs(userId));
    return updated.sessionVersion;
  }

  async mosqueExists(mosqueId: string): Promise<boolean> {
    const count = await prisma.mosque.count(buildMosqueExistsCountArgs(mosqueId));
    return count > 0;
  }

  async districtExists(districtCode: string): Promise<boolean> {
    const count = await prisma.district.count(buildDistrictExistsCountArgs(districtCode));
    return count > 0;
  }
}
