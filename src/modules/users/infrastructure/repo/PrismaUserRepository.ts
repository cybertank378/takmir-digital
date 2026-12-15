import type { PrismaClient } from "@prisma/client";
import { type AccountStatus, UserRole } from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import { UserEntity } from "@/modules/users/domain/entities/UserEntity";
import type {
  CreateUserPersistenceInput,
  UserRepositoryPort,
} from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type {
  AccountDashboardStats,
  PublicUserDTO,
  UserFilters,
} from "@/modules/users/domain/types/UserTypes";

interface UserWithMosqueRow {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly username: string;
  readonly phone: string | null;
  readonly passwordHash: string;
  readonly role: UserRole;
  readonly status: AccountStatus;
  readonly sessionVersion: number;
  readonly mosqueId: string | null;
  readonly emailVerifiedAt: Date | null;
  readonly lastLoginAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly mosque: { readonly name: string } | null;
}

function mapRowToEntity(row: UserWithMosqueRow): UserEntity {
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
    emailVerifiedAt: row.emailVerifiedAt,
    lastLoginAt: row.lastLoginAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export class PrismaUserRepository implements UserRepositoryPort {
  constructor(private readonly db: PrismaClient = prisma) { }

  async findSessionAuthById(id: string): Promise<{
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly avatar: string | null;
    readonly role: UserRole;
    readonly status: AccountStatus;
    readonly mosqueId: string | null;
    readonly sessionVersion: number;
  } | null> {
    return this.db.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        role: true,
        status: true,
        mosqueId: true,
        sessionVersion: true,
      },
    });
  }

  async findById(id: string): Promise<UserEntity | null> {
    const row = await this.db.user.findUnique({
      where: { id },
      include: { mosque: { select: { name: true } } },
    });
    return row ? mapRowToEntity(row) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const normalized = email.trim();
    const row = await this.db.user.findFirst({
      where: { email: { equals: normalized, mode: "insensitive" } },
      include: { mosque: { select: { name: true } } },
    });
    return row ? mapRowToEntity(row) : null;
  }

  async findByUsername(username: string): Promise<UserEntity | null> {
    const normalized = username.trim();
    const row = await this.db.user.findFirst({
      where: { username: { equals: normalized, mode: "insensitive" } },
      include: { mosque: { select: { name: true } } },
    });
    return row ? mapRowToEntity(row) : null;
  }

  async findByEmailOrUsername(identifier: string): Promise<UserEntity | null> {
    const normalized = identifier.replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
    const row = await this.db.user.findFirst({
      where: {
        OR: [
          { email: { equals: normalized, mode: "insensitive" } },
          { username: { equals: normalized, mode: "insensitive" } },
        ],
      },
      include: { mosque: { select: { name: true } } },
    });
    return row ? mapRowToEntity(row) : null;
  }

  async findMany(filters: UserFilters): Promise<readonly PublicUserDTO[]> {
    const search = filters.search?.trim();

    const rows = await this.db.user.findMany({
      where: {
        role: filters.role,
        status: filters.status,
        ...(search
          ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { username: { contains: search, mode: "insensitive" } },
            ],
          }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        phone: true,
        role: true,
        status: true,
        mosqueId: true,
        emailVerifiedAt: true,
        lastLoginAt: true,
        createdAt: true,
        mosque: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      username: row.username,
      phone: row.phone,
      role: row.role,
      status: row.status,
      mosqueId: row.mosqueId,
      mosqueName: row.mosque?.name ?? null,
      emailVerifiedAt: row.emailVerifiedAt,
      lastLoginAt: row.lastLoginAt,
      createdAt: row.createdAt,
    }));
  }

  async getDashboardStats(): Promise<AccountDashboardStats> {
    const grouped = await this.db.user.groupBy({
      by: ["role"],
      _count: { _all: true },
    });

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

  async create(input: CreateUserPersistenceInput): Promise<UserEntity> {
    const row = await this.db.user.create({
      data: {
        name: input.name,
        email: input.email,
        username: input.username,
        phone: input.phone,
        passwordHash: input.passwordHash,
        role: input.role,
        status: input.status,
        mosqueId: input.mosqueId,
        emailVerifiedAt: input.emailVerifiedAt,
      },
      include: { mosque: { select: { name: true } } },
    });
    return mapRowToEntity(row);
  }

  async update(user: UserEntity): Promise<UserEntity> {
    const row = await this.db.user.update({
      where: { id: user.id },
      data: {
        name: user.name,
        phone: user.phone,
        passwordHash: user.passwordHash,
        role: user.role,
        status: user.status,
        sessionVersion: user.sessionVersion,
        mosqueId: user.mosqueId,
        emailVerifiedAt: user.emailVerifiedAt,
      },
      include: { mosque: { select: { name: true } } },
    });
    return mapRowToEntity(row);
  }

  async delete(id: string): Promise<void> {
    await this.db.user.delete({
      where: { id },
    });
  }

  async updateLastLogin(userId: string, loggedInAt: Date): Promise<void> {
    await this.db.user.update({
      where: { id: userId },
      data: { lastLoginAt: loggedInAt },
    });
  }

  async rotateSessionOnLogin(userId: string, loggedInAt: Date): Promise<number> {
    const updated = await this.db.user.update({
      where: { id: userId },
      data: {
        sessionVersion: { increment: 1 },
        lastLoginAt: loggedInAt,
      },
      select: { sessionVersion: true },
    });
    return updated.sessionVersion;
  }

  async incrementSessionVersion(userId: string): Promise<number> {
    const updated = await this.db.user.update({
      where: { id: userId },
      data: {
        sessionVersion: { increment: 1 },
      },
      select: { sessionVersion: true },
    });
    return updated.sessionVersion;
  }

  async mosqueExists(mosqueId: string): Promise<boolean> {
    const count = await this.db.mosque.count({
      where: { id: mosqueId },
    });
    return count > 0;
  }
}