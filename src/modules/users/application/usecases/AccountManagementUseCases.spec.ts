import { describe, expect, it } from "vitest";
import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { ForbiddenError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { AdminCreateAccountUseCase } from "@/modules/users/application/usecases/AdminCreateAccountUseCase";
import { AdminUpdateAccountUseCase } from "@/modules/users/application/usecases/AdminUpdateAccountUseCase";
import { DeleteUserUseCase } from "@/modules/users/application/usecases/DeleteUserUseCase";
import { GetAccountDashboardUseCase } from "@/modules/users/application/usecases/GetAccountDashboardUseCase";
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
import type { AuditLogEntry, AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

class InMemoryUserRepo implements UserRepositoryPort {
  readonly users = new Map<string, UserEntity>();
  readonly validMosqueIds = new Set<string>(["mosque-01"]);
  readonly validDistrictCodes = new Set<string>(["367106", "367101"]);

  async findById(id: string): Promise<UserEntity | null> {
    return this.users.get(id) ?? null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    for (const user of this.users.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  async findByUsername(username: string): Promise<UserEntity | null> {
    for (const user of this.users.values()) {
      if (user.username === username) return user;
    }
    return null;
  }

  async findByEmailOrUsername(identifier: string): Promise<UserEntity | null> {
    const normalized = identifier.trim().toLowerCase();
    return (await this.findByEmail(normalized)) ?? (await this.findByUsername(normalized));
  }

  async findMany(filters: UserFilters): Promise<readonly PublicUserDTO[]> {
    const query = filters.search?.trim().toLowerCase() ?? "";
    const list: PublicUserDTO[] = [];
    for (const user of this.users.values()) {
      if (filters.role && user.role !== filters.role) continue;
      if (filters.status && user.status !== filters.status) continue;
      if (
        query &&
        !user.name.toLowerCase().includes(query) &&
        !user.email.toLowerCase().includes(query) &&
        !user.username.toLowerCase().includes(query)
      ) {
        continue;
      }
      list.push(user.toPublicDTO());
    }
    return list;
  }

  async getDashboardStats(): Promise<AccountDashboardStats> {
    let superAdminCount = 0;
    let adminLtmnuCount = 0;
    let pengurusMasjidCount = 0;
    for (const user of this.users.values()) {
      if (user.role === "SUPER_ADMIN") superAdminCount += 1;
      if (user.role === "ADMIN_LTMNU") adminLtmnuCount += 1;
      if (user.role === "PENGURUS_MASJID") pengurusMasjidCount += 1;
    }
    return {
      totalAccounts: this.users.size,
      superAdminCount,
      adminLtmnuCount,
      pengurusMasjidCount,
    };
  }

  async create(input: CreateUserPersistenceInput): Promise<UserEntity> {
    const now = new Date();
    const entity = UserEntity.reconstitute(`user-${this.users.size + 1}`, {
      ...input,
      sessionVersion: 1,
      mosqueName: input.mosqueId ? "Masjid Al-Ittihad" : null,
      districtCode: input.districtCode ?? null,
      districtName: input.districtCode ? `Kecamatan ${input.districtCode}` : null,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    });
    this.users.set(entity.id, entity);
    return entity;
  }

  async update(user: UserEntity): Promise<UserEntity> {
    this.users.set(user.id, user);
    return user;
  }

  async delete(id: string): Promise<void> {
    const existing = this.users.get(id);
    this.users.delete(id);
    if (existing?.role === "PENGURUS_MASJID" && existing.mosqueId) {
      const hasOtherManager = Array.from(this.users.values()).some(
        (u) => u.mosqueId === existing.mosqueId,
      );
      if (!hasOtherManager) {
        this.validMosqueIds.delete(existing.mosqueId);
      }
    }
  }

  async updateLastLogin(): Promise<void> {}

  async rotateSessionOnLogin(userId: string): Promise<number> {
    const existing = this.users.get(userId);
    return (existing?.sessionVersion ?? 1) + 1;
  }

  async incrementSessionVersion(userId: string): Promise<number> {
    const existing = this.users.get(userId);
    return (existing?.sessionVersion ?? 1) + 1;
  }

  async mosqueExists(mosqueId: string): Promise<boolean> {
    return this.validMosqueIds.has(mosqueId);
  }

  async districtExists(districtCode: string): Promise<boolean> {
    return this.validDistrictCodes.has(districtCode);
  }
}

describe("Account Management Use Cases (Super Admin)", () => {
  const superAdminActor: AuthenticatedActor = {
    userId: "sa-1",
    role: "SUPER_ADMIN",
    mosqueId: null,
    sessionVersion: 1,
    name: "Super Admin",
    email: "superadmin@ltmnu.or.id",
  };

  const adminLtmnuActor: AuthenticatedActor = {
    userId: "al-1",
    role: "ADMIN_LTMNU",
    mosqueId: null,
    sessionVersion: 1,
    name: "Admin LTMNU",
    email: "admin@ltmnu.or.id",
  };

  const mockHasher: PasswordHasherPort = {
    async hash(plain) {
      return `$argon2id$hashed:${plain}`;
    },
    async verify(hash, plain) {
      return hash === `$argon2id$hashed:${plain}`;
    },
  };

  it("forbids ADMIN_LTMNU or PENGURUS_MASJID from creating accounts", async () => {
    const repo = new InMemoryUserRepo();
    const auditLogs: AuditLogEntry[] = [];
    const logger: AuditLoggerPort = {
      async log(entry) {
        auditLogs.push(entry);
      },
    };
    const useCase = new AdminCreateAccountUseCase(repo, mockHasher, logger);

    const result = await useCase.execute(
      adminLtmnuActor,
      {
        name: "Baru",
        email: "baru@ltmnu.or.id",
        username: "baru_user",
        password: "StrongPassword#2026",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
        districtCode: "367106",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(ForbiddenError);
    }
    expect(auditLogs).toHaveLength(0);
  });

  it("rejects PENGURUS_MASJID creation without mosqueId", async () => {
    const repo = new InMemoryUserRepo();
    const logger: AuditLoggerPort = { async log() {} };
    const useCase = new AdminCreateAccountUseCase(repo, mockHasher, logger);

    const result = await useCase.execute(
      superAdminActor,
      {
        name: "Pengurus Tanpa Masjid",
        email: "pengurus@masjid.or.id",
        username: "pengurus_01",
        password: "StrongPassword#2026",
        role: "PENGURUS_MASJID",
        status: "AKTIF",
        mosqueId: null,
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(ValidationError);
      if (result.error instanceof ValidationError) {
        expect(result.error.fieldErrors.mosqueId).toBeDefined();
      }
    }
  });

  it("creates account, reads dashboard stats, updates status with sessionVersion increment, and writes audit logs", async () => {
    const repo = new InMemoryUserRepo();
    const auditLogs: AuditLogEntry[] = [];
    const logger: AuditLoggerPort = {
      async log(entry) {
        auditLogs.push(entry);
      },
    };
    const createUseCase = new AdminCreateAccountUseCase(repo, mockHasher, logger);
    const dashboardUseCase = new GetAccountDashboardUseCase(repo);
    const updateUseCase = new AdminUpdateAccountUseCase(repo, mockHasher, logger);

    const created = await createUseCase.execute(
      superAdminActor,
      {
        name: "Takmir Al-Ittihad",
        email: "takmir@alittihad.or.id",
        username: "takmir_ittihad",
        phone: "081234567890",
        password: "StrongPassword#2026",
        role: "PENGURUS_MASJID",
        status: "AKTIF",
        mosqueId: "mosque-01",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    const dashboard = await dashboardUseCase.execute(superAdminActor, {
      search: "ittihad",
    });

    if (!created.ok) {
      throw new Error("Expected account creation to succeed");
    }

    const updated = await updateUseCase.execute(
      superAdminActor,
      {
        userId: created.value.id,
        name: "Takmir Al-Ittihad Updated",
        phone: "081234567891",
        role: "PENGURUS_MASJID",
        status: "NONAKTIF",
        mosqueId: "mosque-01",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    expect(dashboard.ok).toBe(true);
    if (dashboard.ok) {
      expect(dashboard.value.stats).toEqual({
        totalAccounts: 1,
        superAdminCount: 0,
        adminLtmnuCount: 0,
        pengurusMasjidCount: 1,
      });
      expect(dashboard.value.users).toHaveLength(1);
    }

    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.value.status).toBe("NONAKTIF");
    }
    const persisted = await repo.findById(created.value.id);
    expect(persisted?.sessionVersion).toBe(2);
    expect(auditLogs).toHaveLength(2);
  });

  it("handles duplicate email/username, missing mosque, missing target user, and unauthorized dashboard access", async () => {
    const repo = new InMemoryUserRepo();
    const logger: AuditLoggerPort = { async log() {} };
    const createUseCase = new AdminCreateAccountUseCase(repo, mockHasher, logger);
    const dashboardUseCase = new GetAccountDashboardUseCase(repo);
    const updateUseCase = new AdminUpdateAccountUseCase(repo, mockHasher, logger);

    const deniedDash = await dashboardUseCase.execute(adminLtmnuActor, {});
    expect(deniedDash.ok).toBe(false);

    const missingMosque = await createUseCase.execute(
      superAdminActor,
      {
        name: "Pengurus",
        email: "p1@masjid.or.id",
        username: "pengurus_p1",
        password: "StrongPassword#2026",
        role: "PENGURUS_MASJID",
        status: "AKTIF",
        mosqueId: "mosque-unknown",
      },
      { ipAddress: null, userAgent: null },
    );
    expect(missingMosque.ok).toBe(false);

    await createUseCase.execute(
      superAdminActor,
      {
        name: "Admin Satu",
        email: "satu@ltmnu.or.id",
        username: "admin_satu",
        password: "StrongPassword#2026",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
        districtCode: "367106",
      },
      { ipAddress: null, userAgent: null },
    );

    const dupEmail = await createUseCase.execute(
      superAdminActor,
      {
        name: "Admin Dua",
        email: "satu@ltmnu.or.id",
        username: "admin_dua",
        password: "StrongPassword#2026",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
        districtCode: "367106",
      },
      { ipAddress: null, userAgent: null },
    );
    const dupUser = await createUseCase.execute(
      superAdminActor,
      {
        name: "Admin Dua",
        email: "dua@ltmnu.or.id",
        username: "admin_satu",
        password: "StrongPassword#2026",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
        districtCode: "367106",
      },
      { ipAddress: null, userAgent: null },
    );
    const notFoundUpdate = await updateUseCase.execute(
      superAdminActor,
      {
        userId: "non-existent",
        name: "X",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
      },
      { ipAddress: null, userAgent: null },
    );

    expect(dupEmail.ok).toBe(false);
    expect(dupUser.ok).toBe(false);
    expect(notFoundUpdate.ok).toBe(false);
  });

  it("hashes optional password and increments sessionVersion when Super Admin updates an account password", async () => {
    const repo = new InMemoryUserRepo();
    const logger: AuditLoggerPort = { async log() {} };
    const createUseCase = new AdminCreateAccountUseCase(repo, mockHasher, logger);
    const updateUseCase = new AdminUpdateAccountUseCase(repo, mockHasher, logger);

    const created = await createUseCase.execute(
      superAdminActor,
      {
        name: "Admin Test",
        email: "admintest@ltmnu.or.id",
        username: "admin_test",
        password: "InitialPassword#2026",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
        districtCode: "367106",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    if (!created.ok) {
      throw new Error("Expected creation to succeed");
    }

    const updated = await updateUseCase.execute(
      superAdminActor,
      {
        userId: created.value.id,
        name: "Admin Test",
        password: "UpdatedPassword#2026",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
        districtCode: "367106",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    expect(updated.ok).toBe(true);
    const persisted = await repo.findById(created.value.id);
    expect(persisted?.passwordHash).toBe("$argon2id$hashed:UpdatedPassword#2026");
    expect(persisted?.sessionVersion).toBe(2);
  });

  it("prevents self-deletion and deletes another user account", async () => {
    const repo = new InMemoryUserRepo();
    const auditLogs: AuditLogEntry[] = [];
    const logger: AuditLoggerPort = {
      async log(entry) {
        auditLogs.push(entry);
      },
    };
    const createUseCase = new AdminCreateAccountUseCase(repo, mockHasher, logger);
    const deleteUseCase = new DeleteUserUseCase(repo, logger);

    const selfEntity = UserEntity.reconstitute(superAdminActor.userId, {
      name: superAdminActor.name,
      email: superAdminActor.email,
      username: "superadmin",
      phone: null,
      passwordHash: "$argon2id$super",
      role: "SUPER_ADMIN",
      status: "AKTIF",
      sessionVersion: 1,
      mosqueId: null,
      mosqueName: null,
      emailVerifiedAt: new Date(),
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    repo.users.set(selfEntity.id, selfEntity);

    const created = await createUseCase.execute(
      superAdminActor,
      {
        name: "Admin Sementara",
        email: "sementara@ltmnu.or.id",
        username: "admin_sementara",
        password: "StrongPassword#2026",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
        districtCode: "367106",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    if (!created.ok) {
      throw new Error("Expected account creation to succeed");
    }

    const selfDelete = await deleteUseCase.execute(
      superAdminActor,
      { userId: superAdminActor.userId },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    const deleted = await deleteUseCase.execute(
      superAdminActor,
      { userId: created.value.id },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    expect(selfDelete.ok).toBe(false);
    expect(deleted.ok).toBe(true);
    expect(await repo.findById(created.value.id)).toBeNull();
    expect(auditLogs).toHaveLength(2);
  });

  it("cascades mosque deletion when deleting a PENGURUS_MASJID account", async () => {
    const repo = new InMemoryUserRepo();
    const auditLogs: AuditLogEntry[] = [];
    const logger: AuditLoggerPort = {
      async log(entry) {
        auditLogs.push(entry);
      },
    };
    const deleteUseCase = new DeleteUserUseCase(repo, logger);

    const pengurusEntity = UserEntity.reconstitute("pengurus-1", {
      name: "Pengurus Masjid",
      email: "pengurus@masjid.or.id",
      username: "pengurus_masjid",
      phone: "081234567890",
      passwordHash: "$argon2id$pengurus",
      role: "PENGURUS_MASJID",
      status: "AKTIF",
      sessionVersion: 1,
      mosqueId: "mosque-01",
      mosqueName: "Masjid Al-Ittihad",
      emailVerifiedAt: new Date(),
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    repo.users.set(pengurusEntity.id, pengurusEntity);

    const res = await deleteUseCase.execute(
      superAdminActor,
      { userId: "pengurus-1" },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    expect(res.ok).toBe(true);
    expect(await repo.findById("pengurus-1")).toBeNull();
    expect(await repo.mosqueExists("mosque-01")).toBe(false);
    expect(auditLogs[0]?.mosqueId).toBeNull();
    expect(auditLogs[0]?.metadata).toMatchObject({
      deletedUsername: "pengurus_masjid",
      deletedRole: "PENGURUS_MASJID",
      deletedMosqueId: "mosque-01",
    });
  });

  it("enforces districtCode on ADMIN_LTMNU create/update and clears it for other roles", async () => {
    const repo = new InMemoryUserRepo();
    const logger: AuditLoggerPort = { async log() {} };
    const hasher: PasswordHasherPort = {
      async hash(plain) {
        return `hash:${plain}`;
      },
      async verify() {
        return true;
      },
    };
    const createUseCase = new AdminCreateAccountUseCase(repo, hasher, logger);
    const updateUseCase = new AdminUpdateAccountUseCase(repo, hasher, logger);
    const ctx = { ipAddress: "127.0.0.1", userAgent: "Vitest" };

    const missingDistrict = await createUseCase.execute(
      superAdminActor,
      {
        name: "Admin Tanpa Kecamatan",
        email: "no.district@ltmnu.or.id",
        username: "admin_nodist",
        password: "Password1!",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
        districtCode: null,
      },
      ctx,
    );
    expect(missingDistrict.ok).toBe(false);
    if (!missingDistrict.ok) {
      expect(missingDistrict.error).toBeInstanceOf(ValidationError);
    }

    const unknownDistrict = await createUseCase.execute(
      superAdminActor,
      {
        name: "Admin Kecamatan Asing",
        email: "unknown.dist@ltmnu.or.id",
        username: "admin_unknown",
        password: "Password1!",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
        districtCode: "999999",
      },
      ctx,
    );
    expect(unknownDistrict.ok).toBe(false);

    const created = await createUseCase.execute(
      superAdminActor,
      {
        name: "Admin Ciledug",
        email: "ciledug@ltmnu.or.id",
        username: "admin_ciledug",
        password: "Password1!",
        role: "ADMIN_LTMNU",
        status: "AKTIF",
        districtCode: "367106",
      },
      ctx,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.value.districtCode).toBe("367106");

    const updated = await updateUseCase.execute(
      superAdminActor,
      {
        userId: created.value.id,
        name: "Admin Promoted",
        role: "SUPER_ADMIN",
        status: "AKTIF",
        districtCode: "367106",
      },
      ctx,
    );
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.value.districtCode).toBeNull();
      expect(updated.value.districtName).toBeNull();
    }
  });
});
