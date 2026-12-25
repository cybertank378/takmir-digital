import { describe, expect, it } from "vitest";
import { ConflictError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import { MasterDataService } from "@/modules/master-data/application/services/MasterDataService";
import { CreateMasterDataUseCase } from "@/modules/master-data/application/usecases/CreateMasterDataUseCase";
import { DeleteMasterDataUseCase } from "@/modules/master-data/application/usecases/DeleteMasterDataUseCase";
import { GetMasterDataByIdUseCase } from "@/modules/master-data/application/usecases/GetMasterDataByIdUseCase";
import { ListMasterDataUseCase } from "@/modules/master-data/application/usecases/ListMasterDataUseCase";
import { UpdateMasterDataUseCase } from "@/modules/master-data/application/usecases/UpdateMasterDataUseCase";
import type { MasterDataRepositoryPort } from "@/modules/master-data/domain/interfaces/MasterDataRepositoryPort";
import type {
  FacilityMasterItem,
  MasterDataEntity,
  MasterDataItemMap,
} from "@/modules/master-data/domain/types/MasterDataTypes";
import type { AuditLogEntry, AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

function setup() {
  const facilityStore = new Map<string, FacilityMasterItem>();
  const auditLogs: AuditLogEntry[] = [];

  const superAdmin: AuthenticatedActor = {
    userId: "super-1",
    role: UserRole.SUPER_ADMIN,
    mosqueId: null,
    sessionVersion: 1,
    name: "Super Admin",
    email: "super@ltmnu.or.id",
  };

  const adminLtmnu: AuthenticatedActor = {
    userId: "admin-1",
    role: UserRole.ADMIN_LTMNU,
    mosqueId: null,
    sessionVersion: 1,
    name: "Admin LTMNU",
    email: "admin@ltmnu.or.id",
  };

  const pengurus: AuthenticatedActor = {
    userId: "pengurus-1",
    role: UserRole.PENGURUS_MASJID,
    mosqueId: "mosque-1",
    sessionVersion: 1,
    name: "Pengurus",
    email: "pengurus@masjid.or.id",
  };

  const initialFacility: FacilityMasterItem = {
    id: "fac-1",
    entity: "facility-masters",
    code: "SOUND_SYSTEM",
    category: "Elektronik",
    name: "Sound System",
    defaultUnit: "Unit",
    sortOrder: 1,
    isActive: true,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
  };
  facilityStore.set(initialFacility.id, initialFacility);

  const repo: MasterDataRepositoryPort = {
    async list<E extends MasterDataEntity>(
      entity: E,
      query: { page: number; limit: number; search?: string; status: string },
    ) {
      const all = Array.from(facilityStore.values()).filter((item) => {
        if (query.status === "active" && !item.isActive) return false;
        if (query.status === "inactive" && item.isActive) return false;
        if (
          query.search &&
          !item.name.toLowerCase().includes(query.search.toLowerCase()) &&
          !item.code.toLowerCase().includes(query.search.toLowerCase())
        ) {
          return false;
        }
        return true;
      });
      const total = all.length;
      const start = (query.page - 1) * query.limit;
      const items = all.slice(start, start + query.limit) as unknown as MasterDataItemMap[E][];
      return {
        entity,
        items,
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      };
    },
    async findById<E extends MasterDataEntity>(_entity: E, id: string) {
      return (facilityStore.get(id) ?? null) as MasterDataItemMap[E] | null;
    },
    async create<E extends MasterDataEntity>(_entity: E, input: unknown) {
      const dto = input as {
        code: string;
        category: string;
        name: string;
        defaultUnit: string;
        sortOrder?: number;
        isActive?: boolean;
      };
      for (const existing of facilityStore.values()) {
        if (existing.code === dto.code) {
          throw new ConflictError("Kode data master sudah terdaftar.");
        }
      }
      const created: FacilityMasterItem = {
        id: `fac-${facilityStore.size + 1}`,
        entity: "facility-masters",
        code: dto.code,
        category: dto.category,
        name: dto.name,
        defaultUnit: dto.defaultUnit,
        sortOrder: dto.sortOrder ?? 0,
        isActive: dto.isActive ?? true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      facilityStore.set(created.id, created);
      return created as unknown as MasterDataItemMap[E];
    },
    async update<E extends MasterDataEntity>(_entity: E, id: string, input: unknown) {
      const existing = facilityStore.get(id);
      if (!existing) return null;
      const dto = input as Partial<FacilityMasterItem>;
      const updated: FacilityMasterItem = {
        ...existing,
        ...dto,
        updatedAt: new Date(),
      };
      facilityStore.set(id, updated);
      return updated as unknown as MasterDataItemMap[E];
    },
    async deactivate<E extends MasterDataEntity>(_entity: E, id: string) {
      const existing = facilityStore.get(id);
      if (!existing) return null;
      const updated: FacilityMasterItem = {
        ...existing,
        isActive: false,
        updatedAt: new Date(),
      };
      facilityStore.set(id, updated);
      return updated as unknown as MasterDataItemMap[E];
    },
  };

  const auditLogger: AuditLoggerPort = {
    async log(entry) {
      auditLogs.push(entry);
    },
  };

  const service = new MasterDataService(
    new ListMasterDataUseCase(repo),
    new GetMasterDataByIdUseCase(repo),
    new CreateMasterDataUseCase(repo, auditLogger),
    new UpdateMasterDataUseCase(repo, auditLogger),
    new DeleteMasterDataUseCase(repo, auditLogger),
  );

  return {
    service,
    superAdmin,
    adminLtmnu,
    pengurus,
    auditLogs,
  };
}

const META = { ipAddress: "127.0.0.1", userAgent: "Vitest" };

describe("MasterData Use Cases", () => {
  it("denies access to unauthenticated users and PENGURUS_MASJID", async () => {
    const { service, pengurus } = setup();

    const unauth = await service.list(null, "facility-masters");
    expect(unauth.ok).toBe(false);
    if (!unauth.ok) expect(unauth.error.code).toBe("UNAUTHORIZED");

    const forbiddenRead = await service.list(pengurus, "facility-masters");
    expect(forbiddenRead.ok).toBe(false);
    if (!forbiddenRead.ok) expect(forbiddenRead.error.code).toBe("FORBIDDEN");

    const forbiddenWrite = await service.create(
      pengurus,
      "facility-masters",
      {
        code: "KARPET",
        category: "Ibadah",
        name: "Karpet",
        defaultUnit: "Roll",
      },
      META,
    );
    expect(forbiddenWrite.ok).toBe(false);
    if (!forbiddenWrite.ok) expect(forbiddenWrite.error.code).toBe("FORBIDDEN");
  });

  it("allows ADMIN_LTMNU to read (list) but denies create, update, and deactivate with 403 FORBIDDEN", async () => {
    const { service, adminLtmnu } = setup();

    const listRes = await service.list(adminLtmnu, "facility-masters", {
      page: 1,
      limit: 10,
      search: "sound",
      status: "active",
    });

    expect(listRes.ok).toBe(true);
    if (!listRes.ok) return;
    expect(listRes.value.items).toHaveLength(1);
    expect(listRes.value.items[0]?.code).toBe("SOUND_SYSTEM");
    expect(listRes.value.total).toBe(1);

    const createRes = await service.create(
      adminLtmnu,
      "facility-masters",
      {
        code: "AC_SPLIT",
        category: "Elektronik",
        name: "AC Split",
        defaultUnit: "Unit",
      },
      META,
    );
    expect(createRes.ok).toBe(false);
    if (!createRes.ok) {
      expect(createRes.error.code).toBe("FORBIDDEN");
      expect(createRes.error.statusCode).toBe(403);
    }

    const updateRes = await service.update(
      adminLtmnu,
      "facility-masters",
      "fac-1",
      { name: "Changed by Admin" },
      META,
    );
    expect(updateRes.ok).toBe(false);
    if (!updateRes.ok) {
      expect(updateRes.error.code).toBe("FORBIDDEN");
      expect(updateRes.error.statusCode).toBe(403);
    }

    const deleteRes = await service.deactivate(adminLtmnu, "facility-masters", "fac-1", META);
    expect(deleteRes.ok).toBe(false);
    if (!deleteRes.ok) {
      expect(deleteRes.error.code).toBe("FORBIDDEN");
      expect(deleteRes.error.statusCode).toBe(403);
    }
  });

  it("creates master data, rejects duplicates with ConflictError, and writes audit log", async () => {
    const { service, superAdmin, auditLogs } = setup();

    const created = await service.create(
      superAdmin,
      "facility-masters",
      {
        code: "KARPET_SHALAT",
        category: "Ibadah",
        name: "Karpet Shalat",
        defaultUnit: "Roll",
        sortOrder: 2,
      },
      META,
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.value.code).toBe("KARPET_SHALAT");
    expect(auditLogs.some((l) => l.action === "MASTER_DATA_CREATED")).toBe(true);

    const duplicate = await service.create(
      superAdmin,
      "facility-masters",
      {
        code: "KARPET_SHALAT",
        category: "Ibadah",
        name: "Karpet Duplikat",
        defaultUnit: "Roll",
      },
      META,
    );
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.error.code).toBe("CONFLICT");
  });

  it("updates and deactivates master data, returning NotFoundError when missing", async () => {
    const { service, superAdmin, auditLogs } = setup();

    const missingUpdate = await service.update(
      superAdmin,
      "facility-masters",
      "missing-id",
      { name: "Tidak Ada" },
      META,
    );
    expect(missingUpdate.ok).toBe(false);
    if (!missingUpdate.ok) expect(missingUpdate.error.code).toBe("NOT_FOUND");

    const updated = await service.update(
      superAdmin,
      "facility-masters",
      "fac-1",
      { name: "Sound System Masjid" },
      META,
    );
    expect(updated.ok).toBe(true);
    if (!updated.ok) return;
    expect(updated.value.name).toBe("Sound System Masjid");

    const deactivated = await service.deactivate(superAdmin, "facility-masters", "fac-1", META);
    expect(deactivated.ok).toBe(true);
    if (!deactivated.ok) return;
    expect(deactivated.value.isActive).toBe(false);
    expect(auditLogs.some((l) => l.action === "MASTER_DATA_UPDATED")).toBe(true);
    expect(auditLogs.some((l) => l.action === "MASTER_DATA_DEACTIVATED")).toBe(true);
  });
});
