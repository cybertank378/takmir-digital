import { describe, expect, it } from "vitest";
import { ConflictError, ForbiddenError } from "@/core/errors/DomainError";
import { ListBrandingRequestsUseCase } from "@/modules/branding-requests/application/usecases/ListBrandingRequestsUseCase";
import { ProcessBrandingRequestUseCase } from "@/modules/branding-requests/application/usecases/ProcessBrandingRequestUseCase";
import { SubmitBrandingRequestUseCase } from "@/modules/branding-requests/application/usecases/SubmitBrandingRequestUseCase";
import { BrandingRequestEntity } from "@/modules/branding-requests/domain/entities/BrandingRequestEntity";
import type { BrandingRequestRepositoryPort } from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Branding Requests Use Cases (QR LTMNU & Plang)", () => {
  const setup = () => {
    const requests = new Map<string, BrandingRequestEntity>();

    const repo: BrandingRequestRepositoryPort = {
      async findActiveByMosqueAndType(mosqueId, type) {
        for (const req of requests.values()) {
          if (req.mosqueId === mosqueId && req.type === type && req.isActiveRequest()) {
            return req;
          }
        }
        return null;
      },
      async findById(id) {
        return requests.get(id) ?? null;
      },
      async listByMosque(mosqueId) {
        return [...requests.values()].filter((r) => r.mosqueId === mosqueId).map((r) => r.toDTO());
      },
      async listAll() {
        return [...requests.values()].map((r) => r.toDTO());
      },
      async create(input) {
        const now = new Date();
        const entity = BrandingRequestEntity.reconstitute(`br-${requests.size + 1}`, {
          mosqueId: input.mosqueId,
          mosqueName: "Masjid Al-Ittihad",
          requestedById: input.requestedById,
          type: input.type,
          status: "DIAJUKAN",
          notes: input.notes,
          adminNotes: null,
          processedAt: null,
          createdAt: now,
          updatedAt: now,
        });
        requests.set(entity.id, entity);
        return entity.toDTO();
      },
      async update(entity) {
        requests.set(entity.id, entity);
        return entity.toDTO();
      },
    };

    const auditLogger: AuditLoggerPort = { async log() {} };

    const pengurusA: AuthenticatedActor = {
      userId: "u-a",
      role: "PENGURUS_MASJID",
      mosqueId: "mosque-a",
      sessionVersion: 1,
      name: "Pengurus A",
      email: "a@masjid.or.id",
    };

    const adminLtmnu: AuthenticatedActor = {
      userId: "u-admin",
      role: "ADMIN_LTMNU",
      mosqueId: null,
      sessionVersion: 1,
      name: "Admin LTMNU",
      email: "admin@ltmnu.or.id",
    };

    return {
      pengurusA,
      adminLtmnu,
      submitUseCase: new SubmitBrandingRequestUseCase(repo, auditLogger),
      listUseCase: new ListBrandingRequestsUseCase(repo),
      processUseCase: new ProcessBrandingRequestUseCase(repo, auditLogger),
    };
  };

  it("prevents duplicate active DIAJUKAN request of the same type and allows different type", async () => {
    // Arrange
    const { submitUseCase, listUseCase, pengurusA } = setup();
    const meta = { ipAddress: null, userAgent: null };

    // Act
    const first = await submitUseCase.execute(
      pengurusA,
      { mosqueId: "mosque-a", type: "QR_CODE_LTMNU", notes: "Mohon QR" },
      meta,
    );
    const duplicate = await submitUseCase.execute(
      pengurusA,
      { mosqueId: "mosque-a", type: "QR_CODE_LTMNU" },
      meta,
    );
    const otherType = await submitUseCase.execute(
      pengurusA,
      { mosqueId: "mosque-a", type: "PLANG_PAPANISASI" },
      meta,
    );
    const listed = await listUseCase.execute(pengurusA);

    // Assert
    expect(first.ok).toBe(true);
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.error).toBeInstanceOf(ConflictError);
    expect(otherType.ok).toBe(true);
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value).toHaveLength(2);
  });

  it("restricts ProcessBrandingRequestUseCase to ADMIN_LTMNU / SUPER_ADMIN", async () => {
    // Arrange
    const { submitUseCase, processUseCase, listUseCase, pengurusA, adminLtmnu } = setup();
    const meta = { ipAddress: null, userAgent: null };
    const created = await submitUseCase.execute(
      pengurusA,
      { mosqueId: "mosque-a", type: "QR_CODE_LTMNU" },
      meta,
    );
    if (!created.ok) throw new Error("Setup failed");

    // Act
    const forbidden = await processUseCase.execute(
      pengurusA,
      { requestId: created.value.id, status: "SELESAI", adminNotes: "Self" },
      meta,
    );
    const processed = await processUseCase.execute(
      adminLtmnu,
      {
        requestId: created.value.id,
        status: "SELESAI",
        adminNotes: "QR Code LTMNU telah diterbitkan",
      },
      meta,
    );
    const reprocess = await processUseCase.execute(
      adminLtmnu,
      { requestId: created.value.id, status: "DITOLAK" },
      meta,
    );
    const adminList = await listUseCase.execute(adminLtmnu);

    // Assert
    expect(forbidden.ok).toBe(false);
    if (!forbidden.ok) expect(forbidden.error).toBeInstanceOf(ForbiddenError);
    expect(processed.ok).toBe(true);
    if (processed.ok) expect(processed.value.status).toBe("SELESAI");
    expect(reprocess.ok).toBe(false);
    expect(adminList.ok).toBe(true);
  });

  it("handles unauthenticated, IDOR, and not-found guards", async () => {
    // Arrange
    const { submitUseCase, listUseCase, processUseCase, pengurusA, adminLtmnu } = setup();
    const meta = { ipAddress: null, userAgent: null };

    // Act & Assert
    expect(
      (await submitUseCase.execute(null, { mosqueId: "mosque-a", type: "QR_CODE_LTMNU" }, meta)).ok,
    ).toBe(false);
    expect(
      (
        await submitUseCase.execute(
          pengurusA,
          { mosqueId: "mosque-b", type: "QR_CODE_LTMNU" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect((await listUseCase.execute(null)).ok).toBe(false);
    expect((await listUseCase.execute(pengurusA, "mosque-b")).ok).toBe(false);
    expect(
      (await processUseCase.execute(adminLtmnu, { requestId: "missing", status: "DIPROSES" }, meta))
        .ok,
    ).toBe(false);
  });
});
