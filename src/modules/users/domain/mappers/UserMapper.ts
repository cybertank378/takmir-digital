import { UserRole } from "@/libs/enums";
import type {
  UserPublicRow,
  UserWithMosqueRow,
} from "@/modules/users/domain/builders/UserQueryBuilder";
import { UserEntity } from "@/modules/users/domain/entities/UserEntity";
import type { AccountDashboardStats, PublicUserDTO } from "@/modules/users/domain/types/UserTypes";

export interface UserRoleGroupRow {
  readonly role: UserRole;
  readonly _count: { readonly _all: number };
}

export function toPublicUserDTO(entity: UserEntity): PublicUserDTO {
  return entity.toPublicDTO();
}

export function mapUserRowToEntity(row: UserWithMosqueRow): UserEntity {
  return UserEntity.reconstitute(row.id, {
    name: row.name,
    email: row.email,
    username: row.username,
    phone: row.phone,
    passwordHash: row.passwordHash,
    role: row.role,
    status: row.status,
    sessionVersion: row.sessionVersion,
    mosqueId: row.mosqueId,
    mosqueName: row.mosque?.name ?? null,
    districtCode: row.districtCode ?? null,
    districtName: row.district?.name ?? null,
    emailVerifiedAt: row.emailVerifiedAt,
    lastLoginAt: row.lastLoginAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export function mapUserPublicRowToDTO(row: UserPublicRow): PublicUserDTO {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    username: row.username,
    phone: row.phone,
    role: row.role,
    status: row.status,
    mosqueId: row.mosqueId,
    mosqueName: row.mosque?.name ?? null,
    districtCode: row.districtCode ?? null,
    districtName: row.district?.name ?? null,
    emailVerifiedAt: row.emailVerifiedAt,
    lastLoginAt: row.lastLoginAt,
    createdAt: row.createdAt,
  };
}

export function mapUserRoleGroupToStats(
  grouped: readonly UserRoleGroupRow[],
): AccountDashboardStats {
  let superAdminCount = 0;
  let adminLtmnuCount = 0;
  let pengurusMasjidCount = 0;

  for (const row of grouped) {
    if (row.role === UserRole.SUPER_ADMIN) superAdminCount = row._count._all;
    if (row.role === UserRole.ADMIN_LTMNU) adminLtmnuCount = row._count._all;
    if (row.role === UserRole.PENGURUS_MASJID) pengurusMasjidCount = row._count._all;
  }

  return {
    totalAccounts: superAdminCount + adminLtmnuCount + pengurusMasjidCount,
    superAdminCount,
    adminLtmnuCount,
    pengurusMasjidCount,
  };
}
