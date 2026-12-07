import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { AddTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/AddTakmirNuAmanahUseCase";
import { DeleteTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/DeleteTakmirNuAmanahUseCase";
import { ListTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/ListTakmirNuAmanahUseCase";
import { ListTakmirsUseCase } from "@/modules/takmirs/application/usecases/ListTakmirsUseCase";
import { SoftDeleteTakmirUseCase } from "@/modules/takmirs/application/usecases/SoftDeleteTakmirUseCase";
import { ToggleTakmirStatusUseCase } from "@/modules/takmirs/application/usecases/ToggleTakmirStatusUseCase";
import { UpsertTakmirUseCase } from "@/modules/takmirs/application/usecases/UpsertTakmirUseCase";
import { TakmirEntity } from "@/modules/takmirs/domain/entities/TakmirEntity";
import type { TakmirRepositoryPort } from "@/modules/takmirs/domain/interfaces/TakmirRepositoryPort";
import type { TakmirNuAmanahDTO } from "@/modules/takmirs/domain/types/TakmirTypes";
import type { AuditLogEntry, AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Takmir & NU Amanah Use Cases", () => {
  const setup = () => {
    const takmirs = new Map<string, TakmirEntity>();
    const amanahs = new Map<string, TakmirNuAmanahDTO>();
    const auditLogs: AuditLogEntry[] = [];

    const repo: TakmirRepositoryPort = {
      async listByMosque(mosqueId) {
        const list = [];
        for (const t of takmirs.values()) {
          if (t.mosqueId === mosqueId && t.deletedAt === null) {
            list.push(t.toDTO());
          }
        }
        return list;
      },
      async findById(id) {
        return takmirs.get(id) ?? null;
      },
      async upsertWithPosition(input) {
        const now = new Date();
        const id = input.id ?? `takmir-${takmirs.size + 1}`;
        const entity = TakmirEntity.reconstitute(id, {
          mosqueId: input.mosqueId,
          fullName: input.fullName,
          gender: input.gender ?? null,
          birthPlace: input.birthPlace ?? null,
          birthDate: input.birthDate ?? null,
          lastEducation: input.lastEducation ?? null,
          pesantrenEducation: input.pesantrenEducation,
          pesantrenName: input.pesantrenName ?? null,
          phone: input.phone,
          address: input.address ?? null,
          deletedAt: null,
          position: {
            id: `pos-${id}`,
            takmirId: id,
            mosqueId: input.mosqueId,
            primaryRole: input.primaryRole,
            bidang: input.bidang,
            additionalTasks: input.additionalTasks ?? null,
            servicePeriod: input.servicePeriod ?? null,
            isActive: input.isActive,
            competencies: input.competencies,
          },
          createdAt: now,
          updatedAt: now,
        });
        takmirs.set(id, entity);
        return entity.toDTO();
      },
      async updatePositionStatus(takmirId, mosqueId, isActive) {
        const existing = takmirs.get(takmirId);
        if (!existing || existing.mosqueId !== mosqueId) return null;
        const existingDto = existing.toDTO();
        const toggled = TakmirEntity.reconstitute(takmirId, {
          ...existingDto,
          deletedAt: existing.deletedAt,
          position: existingDto.position ? { ...existingDto.position, isActive } : null,
        });
        takmirs.set(takmirId, toggled);
        return toggled.toDTO();
      },
      async softDelete(takmirId, mosqueId, deletedAt) {
        const existing = takmirs.get(takmirId);
        if (existing && existing.mosqueId === mosqueId) {
          takmirs.set(takmirId, existing.softDelete(deletedAt));
        }
      },
      async listNuAmanahsByMosque(mosqueId) {
        const result: TakmirNuAmanahDTO[] = [];
        for (const a of amanahs.values()) {
          const t = takmirs.get(a.takmirId);
          if (t && t.mosqueId === mosqueId && t.deletedAt === null) {
            result.push(a);
          }
        }
        return result;
      },
      async addNuAmanah(input) {
        const takmir = takmirs.get(input.takmirId);
        const dto: TakmirNuAmanahDTO = {
          id: `amanah-${amanahs.size + 1}`,
          takmirId: input.takmirId,
          takmirName: takmir?.fullName ?? "Takmir",
          orgType: input.orgType,
          orgName: input.orgName,
          orgLevel: input.orgLevel,
          position: input.position,
          servicePeriod: input.servicePeriod ?? null,
          notes: input.notes ?? null,
        };
        amanahs.set(dto.id, dto);
        return dto;
      },
      async findNuAmanahById(amanahId) {
        const a = amanahs.get(amanahId);
        if (!a) return null;
        const t = takmirs.get(a.takmirId);
        return t ? { id: a.id, mosqueId: t.mosqueId } : null;
      },
      async deleteNuAmanah(amanahId) {
        amanahs.delete(amanahId);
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
      takmirs,
      auditLogs,
      pengurusA,
      pengurusB,
      listUseCase: new ListTakmirsUseCase(repo),
      upsertUseCase: new UpsertTakmirUseCase(repo, auditLogger),
      toggleUseCase: new ToggleTakmirStatusUseCase(repo, auditLogger),
      softDeleteUseCase: new SoftDeleteTakmirUseCase(repo, auditLogger),
      listAmanahUseCase: new ListTakmirNuAmanahUseCase(repo),
      addAmanahUseCase: new AddTakmirNuAmanahUseCase(repo, auditLogger),
      deleteAmanahUseCase: new DeleteTakmirNuAmanahUseCase(repo, auditLogger),
    };
  };

  it("validates required fields and clears pesantrenName when pesantrenEducation is false", async () => {
    // Arrange
    const { upsertUseCase, pengurusA } = setup();

    // Act
    const invalid = await upsertUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        fullName: "",
        phone: "",
        pesantrenEducation: true,
        primaryRole: "",
        bidang: [],
        isActive: true,
        competencies: [],
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    const saved = await upsertUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        fullName: "Ustadz Hasan",
        phone: "081234567890",
        pesantrenEducation: false,
        pesantrenName: "Seharusnya Terhapus",
        primaryRole: "Imam Rawatib",
        bidang: ["Imarah"],
        isActive: true,
        competencies: ["Tahfidz"],
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(invalid.ok).toBe(false);
    expect(saved.ok).toBe(true);
    if (saved.ok) {
      expect(saved.value.pesantrenName).toBeNull();
    }
  });

  it("toggles active status and rejects cross-mosque IDOR", async () => {
    // Arrange
    const { upsertUseCase, toggleUseCase, pengurusA, pengurusB } = setup();
    const created = await upsertUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        fullName: "H. Ridwan",
        phone: "081234567891",
        pesantrenEducation: true,
        pesantrenName: "Pesantren Tebuireng",
        primaryRole: "Ketua DKM",
        bidang: ["Idarah"],
        isActive: true,
        competencies: [],
      },
      { ipAddress: null, userAgent: null },
    );
    if (!created.ok) throw new Error("Setup failed");

    // Act
    const idor = await toggleUseCase.execute(pengurusB, created.value.id, {
      ipAddress: null,
      userAgent: null,
    });
    const toggled = await toggleUseCase.execute(pengurusA, created.value.id, {
      ipAddress: null,
      userAgent: null,
    });

    // Assert
    expect(idor.ok).toBe(false);
    if (!idor.ok) expect(idor.error).toBeInstanceOf(ForbiddenError);
    expect(toggled.ok).toBe(true);
    if (toggled.ok) expect(toggled.value.position?.isActive).toBe(false);
  });

  it("blocks NU Amanah for foreign takmir and rejects Ranting for BANOM/LEMBAGA", async () => {
    // Arrange
    const {
      upsertUseCase,
      addAmanahUseCase,
      listAmanahUseCase,
      deleteAmanahUseCase,
      pengurusA,
      pengurusB,
    } = setup();
    const created = await upsertUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        fullName: "Ahmad Muzakki",
        phone: "081234567892",
        pesantrenEducation: false,
        primaryRole: "Sekretaris",
        bidang: ["Idarah"],
        isActive: true,
        competencies: [],
      },
      { ipAddress: null, userAgent: null },
    );
    if (!created.ok) throw new Error("Setup failed");

    // Act
    const idor = await addAmanahUseCase.execute(
      pengurusB,
      {
        mosqueId: "mosque-b",
        takmirId: created.value.id,
        orgType: "NU",
        orgName: "PCNU Kota Tangerang",
        orgLevel: "Cabang",
        position: "Wakil Sekretaris",
      },
      { ipAddress: null, userAgent: null },
    );

    const invalidLevel = await addAmanahUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        takmirId: created.value.id,
        orgType: "BANOM",
        orgName: "GP Ansor",
        orgLevel: "Ranting",
        position: "Anggota",
      },
      { ipAddress: null, userAgent: null },
    );

    const validAmanah = await addAmanahUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        takmirId: created.value.id,
        orgType: "LEMBAGA",
        orgName: "LTMNU (Lembaga Takmir Masjid NU)",
        orgLevel: "Cabang",
        position: "Pengurus Harian",
      },
      { ipAddress: null, userAgent: null },
    );

    const listed = await listAmanahUseCase.execute(pengurusA);

    // Assert
    expect(idor.ok).toBe(false);
    if (!idor.ok) expect(idor.error).toBeInstanceOf(ForbiddenError);
    expect(invalidLevel.ok).toBe(false);
    if (!invalidLevel.ok) expect(invalidLevel.error).toBeInstanceOf(ValidationError);
    expect(validAmanah.ok).toBe(true);
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value).toHaveLength(1);

    if (validAmanah.ok) {
      const del = await deleteAmanahUseCase.execute(pengurusA, validAmanah.value.id, {
        ipAddress: null,
        userAgent: null,
      });
      expect(del.ok).toBe(true);
    }
  });

  it("soft-deletes takmir so it is hidden from ListTakmirsUseCase but preserved in store and AuditLog", async () => {
    // Arrange
    const { takmirs, auditLogs, upsertUseCase, softDeleteUseCase, listUseCase, pengurusA } =
      setup();
    const created = await upsertUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        fullName: "H. Syarif",
        phone: "081234567893",
        pesantrenEducation: false,
        primaryRole: "Bendahara",
        bidang: ["Idarah"],
        isActive: true,
        competencies: [],
      },
      { ipAddress: null, userAgent: null },
    );
    if (!created.ok) throw new Error("Setup failed");

    // Act
    const deleted = await softDeleteUseCase.execute(pengurusA, created.value.id, {
      ipAddress: "127.0.0.1",
      userAgent: "Vitest",
    });
    const listAfter = await listUseCase.execute(pengurusA);

    // Assert
    expect(deleted.ok).toBe(true);
    expect(listAfter.ok).toBe(true);
    if (listAfter.ok) expect(listAfter.value).toHaveLength(0);
    expect(takmirs.get(created.value.id)?.deletedAt).not.toBeNull();
    expect(auditLogs.some((log) => log.action === "TAKMIR_SOFT_DELETED")).toBe(true);
  });

  it("enforces unauthenticated, not-found, and edit-by-id branches across Takmir use cases", async () => {
    // Arrange
    const {
      upsertUseCase,
      listUseCase,
      toggleUseCase,
      softDeleteUseCase,
      listAmanahUseCase,
      addAmanahUseCase,
      deleteAmanahUseCase,
      pengurusA,
      pengurusB,
    } = setup();
    const meta = { ipAddress: null, userAgent: null };

    // Act & Assert
    expect((await listUseCase.execute(null)).ok).toBe(false);
    expect((await listUseCase.execute(pengurusA, "mosque-b")).ok).toBe(false);
    expect((await listAmanahUseCase.execute(null)).ok).toBe(false);
    expect((await listAmanahUseCase.execute(pengurusA, "mosque-b")).ok).toBe(false);
    expect((await toggleUseCase.execute(null, "t-1", meta)).ok).toBe(false);
    expect((await toggleUseCase.execute(pengurusA, "missing", meta)).ok).toBe(false);
    expect((await softDeleteUseCase.execute(null, "t-1", meta)).ok).toBe(false);
    expect((await softDeleteUseCase.execute(pengurusA, "missing", meta)).ok).toBe(false);
    expect((await softDeleteUseCase.execute(pengurusB, "missing", meta)).ok).toBe(false);
    expect((await deleteAmanahUseCase.execute(null, "a-1", meta)).ok).toBe(false);
    expect((await deleteAmanahUseCase.execute(pengurusA, "missing", meta)).ok).toBe(false);
    expect(
      (
        await addAmanahUseCase.execute(
          null,
          {
            mosqueId: "mosque-a",
            takmirId: "t-1",
            orgType: "NU",
            orgName: "PCNU",
            orgLevel: "Cabang",
            position: "Ketua",
          },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await addAmanahUseCase.execute(
          pengurusA,
          {
            mosqueId: "mosque-a",
            takmirId: "missing",
            orgType: "NU",
            orgName: "PCNU",
            orgLevel: "Cabang",
            position: "Ketua",
          },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await upsertUseCase.execute(
          pengurusA,
          {
            id: "missing",
            mosqueId: "mosque-a",
            fullName: "A",
            phone: "081234",
            pesantrenEducation: false,
            primaryRole: "Ketua",
            bidang: [],
            isActive: true,
            competencies: [],
          },
          meta,
        )
      ).ok,
    ).toBe(false);
  });
});
