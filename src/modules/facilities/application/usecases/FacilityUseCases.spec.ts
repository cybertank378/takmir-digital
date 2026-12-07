import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { InitializeDefaultFacilitiesUseCase } from "@/modules/facilities/application/usecases/InitializeDefaultFacilitiesUseCase";
import { ListFacilitiesUseCase } from "@/modules/facilities/application/usecases/ListFacilitiesUseCase";
import { SoftDeleteFacilityUseCase } from "@/modules/facilities/application/usecases/SoftDeleteFacilityUseCase";
import { UpsertFacilityUseCase } from "@/modules/facilities/application/usecases/UpsertFacilityUseCase";
import {
  DEFAULT_FACILITIES,
  FACILITY_CATEGORIES,
} from "@/modules/facilities/domain/constants/defaultFacilities";
import { MosqueFacilityEntity } from "@/modules/facilities/domain/entities/MosqueFacilityEntity";
import type { FacilityRepositoryPort } from "@/modules/facilities/domain/interfaces/FacilityRepositoryPort";
import type { AuditLogEntry, AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Facilities Domain & Use Cases", () => {
  const setup = () => {
    const items = new Map<string, MosqueFacilityEntity>();
    const auditLogs: AuditLogEntry[] = [];

    const repo: FacilityRepositoryPort = {
      async countActiveByMosque(mosqueId) {
        let count = 0;
        for (const item of items.values()) {
          if (item.mosqueId === mosqueId && item.deletedAt === null) count += 1;
        }
        return count;
      },
      async seedDefaults(mosqueId, defaults) {
        const now = new Date();
        for (const d of defaults) {
          const id = `fac-${items.size + 1}`;
          items.set(
            id,
            MosqueFacilityEntity.reconstitute(id, {
              mosqueId,
              category: d.category,
              name: d.name,
              unit: d.unit,
              qty: 0,
              condition: null,
              notes: null,
              deletedAt: null,
              createdAt: now,
              updatedAt: now,
            }),
          );
        }
        return defaults.length;
      },
      async listActiveByMosque(mosqueId) {
        const list = [];
        for (const item of items.values()) {
          if (item.mosqueId === mosqueId && item.deletedAt === null) {
            list.push(item.toDTO());
          }
        }
        return list;
      },
      async findById(id) {
        return items.get(id) ?? null;
      },
      async upsert(input) {
        const now = new Date();
        const id = input.id ?? `fac-${items.size + 1}`;
        const entity = MosqueFacilityEntity.reconstitute(id, {
          mosqueId: input.mosqueId,
          category: input.category,
          name: input.name,
          unit: input.unit,
          qty: input.qty,
          condition: input.condition ?? null,
          notes: input.notes ?? null,
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        });
        items.set(id, entity);
        return entity.toDTO();
      },
      async softDelete(facilityId, mosqueId, deletedAt) {
        const existing = items.get(facilityId);
        if (existing && existing.mosqueId === mosqueId) {
          items.set(
            facilityId,
            MosqueFacilityEntity.reconstitute(facilityId, {
              ...existing.toDTO(),
              deletedAt,
            }),
          );
        }
      },
    };

    const auditLogger: AuditLoggerPort = {
      async log(entry) {
        auditLogs.push(entry);
      },
    };

    const pengurusA: AuthenticatedActor = {
      userId: "user-a",
      role: "PENGURUS_MASJID",
      mosqueId: "mosque-a",
      sessionVersion: 1,
      name: "Pengurus A",
      email: "a@masjid.or.id",
    };

    const pengurusB: AuthenticatedActor = {
      userId: "user-b",
      role: "PENGURUS_MASJID",
      mosqueId: "mosque-b",
      sessionVersion: 1,
      name: "Pengurus B",
      email: "b@masjid.or.id",
    };

    return {
      auditLogs,
      pengurusA,
      pengurusB,
      initUseCase: new InitializeDefaultFacilitiesUseCase(repo, auditLogger),
      listUseCase: new ListFacilitiesUseCase(repo),
      upsertUseCase: new UpsertFacilityUseCase(repo, auditLogger),
      deleteUseCase: new SoftDeleteFacilityUseCase(repo, auditLogger),
    };
  };

  it("initializes 56 default facilities across 8 categories idempotently", async () => {
    // Arrange
    const { initUseCase, pengurusA } = setup();

    // Act
    const first = await initUseCase.execute(pengurusA, "mosque-a", {
      ipAddress: null,
      userAgent: null,
    });
    const second = await initUseCase.execute(pengurusA, "mosque-a", {
      ipAddress: null,
      userAgent: null,
    });

    // Assert
    expect(FACILITY_CATEGORIES).toHaveLength(8);
    expect(DEFAULT_FACILITIES).toHaveLength(56);
    expect(first.ok).toBe(true);
    if (first.ok) expect(first.value.insertedCount).toBe(56);
    expect(second.ok).toBe(true);
    if (second.ok) expect(second.value.insertedCount).toBe(0);
  });

  it("rejects negative or fractional qty and blocks cross-mosque IDOR", async () => {
    // Arrange
    const { upsertUseCase, pengurusA, pengurusB } = setup();

    // Act
    const negative = await upsertUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "Fasilitas Ibadah",
        name: "Mimbar",
        unit: "Unit",
        qty: -1,
      },
      { ipAddress: null, userAgent: null },
    );
    const fractional = await upsertUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "Fasilitas Ibadah",
        name: "Mimbar",
        unit: "Unit",
        qty: 1.5,
      },
      { ipAddress: null, userAgent: null },
    );
    const idor = await upsertUseCase.execute(
      pengurusB,
      {
        mosqueId: "mosque-a",
        category: "Fasilitas Ibadah",
        name: "Mimbar",
        unit: "Unit",
        qty: 1,
      },
      { ipAddress: null, userAgent: null },
    );

    // Assert
    expect(negative.ok).toBe(false);
    if (!negative.ok) expect(negative.error).toBeInstanceOf(ValidationError);
    expect(fractional.ok).toBe(false);
    expect(idor.ok).toBe(false);
    if (!idor.ok) expect(idor.error).toBeInstanceOf(ForbiddenError);
  });

  it("calculates availableCount only for qty > 0 and deletedAt === null, and supports filters", async () => {
    // Arrange
    const { upsertUseCase, listUseCase, deleteUseCase, pengurusA } = setup();
    await upsertUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "Fasilitas Ibadah",
        name: "Karpet Shalat",
        unit: "Set",
        qty: 4,
      },
      { ipAddress: null, userAgent: null },
    );
    await upsertUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "Fasilitas Ibadah",
        name: "Mimbar",
        unit: "Unit",
        qty: 0,
      },
      { ipAddress: null, userAgent: null },
    );
    const toDelete = await upsertUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "Teknologi & Digital",
        name: "Sound System",
        unit: "Set",
        qty: 2,
      },
      { ipAddress: null, userAgent: null },
    );
    if (!toDelete.ok) throw new Error("Setup failed");
    await deleteUseCase.execute(pengurusA, toDelete.value.id, {
      ipAddress: null,
      userAgent: null,
    });

    // Act
    const allRes = await listUseCase.execute(pengurusA, {});
    const filteredRes = await listUseCase.execute(pengurusA, {
      category: "Fasilitas Ibadah",
      unit: "Set",
      search: "karpet",
    });

    // Assert
    expect(allRes.ok).toBe(true);
    if (allRes.ok) {
      expect(allRes.value.summary).toEqual({
        totalTypes: 2,
        availableCount: 1,
      });
    }
    expect(filteredRes.ok).toBe(true);
    if (filteredRes.ok) {
      expect(filteredRes.value.items).toHaveLength(1);
    }
  });

  it("handles empty category/name/unit, edit-by-id, and unauthenticated/IDOR guards", async () => {
    // Arrange
    const { initUseCase, listUseCase, upsertUseCase, deleteUseCase, pengurusA, pengurusB } =
      setup();
    const meta = { ipAddress: null, userAgent: null };

    // Act & Assert
    expect((await initUseCase.execute(null, "mosque-a", meta)).ok).toBe(false);
    expect((await initUseCase.execute(pengurusB, "mosque-a", meta)).ok).toBe(false);
    expect((await listUseCase.execute(null, {})).ok).toBe(false);
    expect((await listUseCase.execute(pengurusB, {}, "mosque-a")).ok).toBe(false);
    expect(
      (
        await upsertUseCase.execute(
          null,
          { mosqueId: "mosque-a", category: "A", name: "B", unit: "C", qty: 1 },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect((await deleteUseCase.execute(null, "f-1", meta)).ok).toBe(false);
    expect((await deleteUseCase.execute(pengurusA, "missing", meta)).ok).toBe(false);

    const invalidEmpty = await upsertUseCase.execute(
      pengurusA,
      { mosqueId: "mosque-a", category: " ", name: " ", unit: " ", qty: 1 },
      meta,
    );
    expect(invalidEmpty.ok).toBe(false);

    const created = await upsertUseCase.execute(
      pengurusA,
      { mosqueId: "mosque-a", category: "Aksesibilitas", name: "Ramp", unit: "Unit", qty: 1 },
      meta,
    );
    if (!created.ok) throw new Error("Setup failed");

    const updated = await upsertUseCase.execute(
      pengurusA,
      {
        id: created.value.id,
        mosqueId: "mosque-a",
        category: "Aksesibilitas",
        name: "Ramp Baru",
        unit: "Unit",
        qty: 2,
      },
      meta,
    );
    const missingUpdate = await upsertUseCase.execute(
      pengurusA,
      {
        id: "missing",
        mosqueId: "mosque-a",
        category: "Aksesibilitas",
        name: "X",
        unit: "Unit",
        qty: 1,
      },
      meta,
    );
    const deleteIdor = await deleteUseCase.execute(pengurusB, created.value.id, meta);

    expect(updated.ok).toBe(true);
    expect(missingUpdate.ok).toBe(false);
    expect(deleteIdor.ok).toBe(false);
  });
});
