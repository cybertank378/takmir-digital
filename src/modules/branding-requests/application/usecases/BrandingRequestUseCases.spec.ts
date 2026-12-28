import { describe, expect, it, vi } from "vitest";
import { ConflictError, ForbiddenError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import {
  NotificationCategory,
  PublicationStatus,
  UserRole,
  VerificationStatus,
} from "@/libs/enums";
import { ListBrandingRequestsUseCase } from "@/modules/branding-requests/application/usecases/ListBrandingRequestsUseCase";
import { ProcessBrandingRequestUseCase } from "@/modules/branding-requests/application/usecases/ProcessBrandingRequestUseCase";
import { SubmitBrandingRequestUseCase } from "@/modules/branding-requests/application/usecases/SubmitBrandingRequestUseCase";
import { BrandingRequestEntity } from "@/modules/branding-requests/domain/entities/BrandingRequestEntity";
import type { BrandingRequestRepositoryPort } from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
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
      async listAll(districtCode) {
        return [...requests.values()]
          .filter((r) => !districtCode || r.mosqueDistrictCode === districtCode)
          .map((r) => r.toDTO());
      },
      async create(input) {
        const now = new Date();
        const entity = BrandingRequestEntity.reconstitute(`br-${requests.size + 1}`, {
          mosqueId: input.mosqueId,
          mosqueName: "Masjid Al-Ittihad",
          mosqueDistrictCode: "367106",
          requestedById: input.requestedById,
          type: input.type,
          status: "DIAJUKAN",
          notes: null,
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
      districtCode: "367106",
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
      { mosqueId: "mosque-a", type: "QR_CODE_LTMNU" },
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

  it("mendukung 3 opsi flow (PUBLIKASI_PORTAL, QR_CODE_LTMNU, PLANG_PAPANISASI) beserta guard verifikasi, sinkronisasi publikasi/QR, dan notifikasi 3 fase", async () => {
    const requests = new Map<string, BrandingRequestEntity>();
    let mosqueState = {
      id: "mosque-a",
      name: "Masjid Al-Ittihad",
      ltmnuCode: "LTMNU-MA-001",
      verificationStatus: VerificationStatus.DIAJUKAN as string,
      publicationStatus: PublicationStatus.BELUM_DIAJUKAN as string,
      qrPrintedAt: null as Date | null,
    };

    const syncCalls: Array<{
      readonly mosqueId: string;
      readonly publicationStatus?: PublicationStatus;
      readonly qrPrintedAt?: Date;
    }> = [];

    const repo: BrandingRequestRepositoryPort = {
      async findMosqueEligibility(mosqueId) {
        return mosqueId === mosqueState.id ? { ...mosqueState } : null;
      },
      async findActiveByMosqueAndType(mosqueId, type) {
        for (const req of requests.values()) {
          if (req.mosqueId === mosqueId && req.type === type && req.isActiveRequest()) {
            return req;
          }
        }
        return null;
      },
      async hasOtherActiveRequest(mosqueId, excludeId) {
        for (const req of requests.values()) {
          if (req.mosqueId === mosqueId && req.id !== excludeId && req.isActiveRequest()) {
            return true;
          }
        }
        return false;
      },
      async findById(id) {
        return requests.get(id) ?? null;
      },
      async listByMosque(mosqueId) {
        return [...requests.values()].filter((r) => r.mosqueId === mosqueId).map((r) => r.toDTO());
      },
      async listAll(districtCode) {
        return [...requests.values()]
          .filter((r) => !districtCode || r.mosqueDistrictCode === districtCode)
          .map((r) => r.toDTO());
      },
      async create(input) {
        const now = new Date("2026-12-13T12:00:00Z");
        const entity = BrandingRequestEntity.reconstitute(`br-${requests.size + 1}`, {
          mosqueId: input.mosqueId,
          mosqueName: mosqueState.name,
          mosqueLtmnuCode: mosqueState.ltmnuCode,
          mosqueDistrictCode: "367106",
          requestedById: input.requestedById,
          type: input.type,
          status: "DIAJUKAN",
          notes: null,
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
      async syncMosquePublicationAndQr(params) {
        syncCalls.push(params);
        if (params.publicationStatus) {
          mosqueState = { ...mosqueState, publicationStatus: params.publicationStatus };
        }
        if (params.qrPrintedAt) {
          mosqueState = { ...mosqueState, qrPrintedAt: params.qrPrintedAt };
        }
      },
    };

    const notifier: WorkflowNotificationPort = {
      notifySubmission: vi.fn(async () => {}),
      notifyApproval: vi.fn(async () => {}),
      notifyRejection: vi.fn(async () => {}),
      notifyPhase1Submission: vi.fn(async () => ({
        phase: "PHASE_1_SUBMISSION" as const,
        referenceId: "br-1",
        targets: [],
      })),
      notifyPhase2Escalation: vi.fn(async () => ({
        phase: "PHASE_2_ESCALATION" as const,
        referenceId: "br-1",
        targets: [],
      })),
      notifyPhase3Decision: vi.fn(async () => ({
        phase: "PHASE_3_DECISION" as const,
        referenceId: "br-1",
        targets: [],
      })),
    };

    const auditLogger: AuditLoggerPort = { async log() {} };
    const submitUseCase = new SubmitBrandingRequestUseCase(repo, auditLogger, notifier);
    const processUseCase = new ProcessBrandingRequestUseCase(repo, auditLogger, notifier);
    const meta = { ipAddress: null, userAgent: null };

    const pengurus: AuthenticatedActor = {
      userId: "u-pm",
      role: UserRole.PENGURUS_MASJID,
      mosqueId: "mosque-a",
      sessionVersion: 1,
      name: "Pengurus",
      email: "pm@masjid.or.id",
    };
    const adminLtmnu: AuthenticatedActor = {
      userId: "u-al",
      role: UserRole.ADMIN_LTMNU,
      mosqueId: null,
      districtCode: "367106",
      sessionVersion: 1,
      name: "Admin LTMNU",
      email: "al@ltmnu.or.id",
    };
    const superAdmin: AuthenticatedActor = {
      userId: "u-sa",
      role: UserRole.SUPER_ADMIN,
      mosqueId: null,
      sessionVersion: 1,
      name: "Super Admin",
      email: "sa@ltmnu.or.id",
    };

    // 1. Belum TERVERIFIKASI -> ditolak dengan ValidationError
    const unverifiedRes = await submitUseCase.execute(
      pengurus,
      { mosqueId: "mosque-a", type: "PUBLIKASI_PORTAL" },
      meta,
    );
    expect(unverifiedRes.ok).toBe(false);
    if (!unverifiedRes.ok) expect(unverifiedRes.error).toBeInstanceOf(ValidationError);

    // 2. Setelah TERVERIFIKASI -> Opsi 1 (PUBLIKASI_PORTAL) berhasil, status publikasi jadi MENUNGGU_PERSETUJUAN, kategori PUBLICATION
    mosqueState = { ...mosqueState, verificationStatus: VerificationStatus.TERVERIFIKASI };
    const pubSubmit = await submitUseCase.execute(
      pengurus,
      { mosqueId: "mosque-a", type: "PUBLIKASI_PORTAL" },
      meta,
    );
    expect(pubSubmit.ok).toBe(true);
    expect(mosqueState.publicationStatus).toBe(PublicationStatus.MENUNGGU_PERSETUJUAN);
    expect(notifier.notifyPhase1Submission).toHaveBeenCalledWith(
      expect.objectContaining({
        category: NotificationCategory.PUBLICATION,
        ltmnuCode: "LTMNU-MA-001",
      }),
    );

    // 3. Admin LTMNU memproses DIPROSES -> Fase 2 Eskalasi ke Super Admin
    if (!pubSubmit.ok) throw new Error("Expected pubSubmit ok");
    const escalated = await processUseCase.execute(
      adminLtmnu,
      { requestId: pubSubmit.value.id, status: "DIPROSES", adminNotes: "Berkas dicek Admin LTMNU" },
      meta,
    );
    expect(escalated.ok).toBe(true);
    expect(notifier.notifyPhase2Escalation).toHaveBeenCalledTimes(1);

    // 4. Super Admin menyetujui Opsi 1 (SELESAI) -> publicationStatus=DISETUJUI, qrPrintedAt tetap null, Fase 3 Decision terpanggil
    const pubDone = await processUseCase.execute(
      superAdmin,
      {
        requestId: pubSubmit.value.id,
        status: "SELESAI",
        adminNotes: "Disetujui tayang di portal",
      },
      meta,
    );
    expect(pubDone.ok).toBe(true);
    expect(mosqueState.publicationStatus).toBe(PublicationStatus.DISETUJUI);
    expect(mosqueState.qrPrintedAt).toBeNull();
    expect(notifier.notifyPhase3Decision).toHaveBeenCalledTimes(1);

    // 5. Karena sudah DISETUJUI publikasi, Opsi 1 (PUBLIKASI_PORTAL saja) ditolak ConflictError, tapi Opsi 2 (QR_CODE_LTMNU) dan Opsi 3 (PLANG_PAPANISASI) tetap diizinkan
    const pubAgain = await submitUseCase.execute(
      pengurus,
      { mosqueId: "mosque-a", type: "PUBLIKASI_PORTAL" },
      meta,
    );
    expect(pubAgain.ok).toBe(false);
    if (!pubAgain.ok) expect(pubAgain.error).toBeInstanceOf(ConflictError);

    const qrSubmit = await submitUseCase.execute(
      pengurus,
      { mosqueId: "mosque-a", type: "QR_CODE_LTMNU" },
      meta,
    );
    expect(qrSubmit.ok).toBe(true);

    // 6. Super Admin menyelesaikan Opsi 2 (QR_CODE_LTMNU) -> qrPrintedAt terisi
    if (!qrSubmit.ok) throw new Error("Expected qrSubmit ok");
    const qrDone = await processUseCase.execute(
      superAdmin,
      { requestId: qrSubmit.value.id, status: "SELESAI", adminNotes: "Stiker QR siap cetak" },
      meta,
    );
    expect(qrDone.ok).toBe(true);
    expect(mosqueState.qrPrintedAt).toBeInstanceOf(Date);

    // 7. Opsi 3 (PLANG_PAPANISASI) juga dapat diajukan
    const plangSubmit = await submitUseCase.execute(
      pengurus,
      { mosqueId: "mosque-a", type: "PLANG_PAPANISASI" },
      meta,
    );
    expect(plangSubmit.ok).toBe(true);
    expect(syncCalls.length).toBeGreaterThanOrEqual(3);
  });

  it("isolates ListBrandingRequestsUseCase and blocks cross-district ProcessBrandingRequestUseCase for ADMIN_LTMNU", async () => {
    const requests = new Map<string, BrandingRequestEntity>();
    const now = new Date();
    requests.set(
      "br-ciledug",
      BrandingRequestEntity.reconstitute("br-ciledug", {
        mosqueId: "mosque-ciledug",
        mosqueName: "Masjid Ciledug",
        mosqueDistrictCode: "367106",
        requestedById: "u-1",
        type: "QR_CODE_LTMNU",
        status: "DIAJUKAN",
        notes: null,
        adminNotes: null,
        processedAt: null,
        createdAt: now,
        updatedAt: now,
      }),
    );
    requests.set(
      "br-cipondoh",
      BrandingRequestEntity.reconstitute("br-cipondoh", {
        mosqueId: "mosque-cipondoh",
        mosqueName: "Masjid Cipondoh",
        mosqueDistrictCode: "367101",
        requestedById: "u-2",
        type: "QR_CODE_LTMNU",
        status: "DIAJUKAN",
        notes: null,
        adminNotes: null,
        processedAt: null,
        createdAt: now,
        updatedAt: now,
      }),
    );

    const repo: BrandingRequestRepositoryPort = {
      async findActiveByMosqueAndType() {
        return null;
      },
      async findById(id) {
        return requests.get(id) ?? null;
      },
      async listByMosque(mosqueId) {
        return [...requests.values()].filter((r) => r.mosqueId === mosqueId).map((r) => r.toDTO());
      },
      async listAll(districtCode) {
        return [...requests.values()]
          .filter((r) => !districtCode || r.mosqueDistrictCode === districtCode)
          .map((r) => r.toDTO());
      },
      async create() {
        throw new Error("not used");
      },
      async update(entity) {
        requests.set(entity.id, entity);
        return entity.toDTO();
      },
    };

    const auditLogger: AuditLoggerPort = { async log() {} };
    const listUseCase = new ListBrandingRequestsUseCase(repo);
    const processUseCase = new ProcessBrandingRequestUseCase(repo, auditLogger);

    const adminCiledug: AuthenticatedActor = {
      userId: "u-admin-ciledug",
      role: UserRole.ADMIN_LTMNU,
      mosqueId: null,
      districtCode: "367106",
      sessionVersion: 1,
      name: "Admin Ciledug",
      email: "ciledug@ltmnu.or.id",
    };
    const adminUnassigned: AuthenticatedActor = {
      ...adminCiledug,
      userId: "u-admin-unassigned",
      districtCode: null,
    };
    const superAdmin: AuthenticatedActor = {
      userId: "u-super",
      role: UserRole.SUPER_ADMIN,
      mosqueId: null,
      sessionVersion: 1,
      name: "Super Admin",
      email: "super@ltmnu.or.id",
    };

    const unassignedList = await listUseCase.execute(adminUnassigned);
    expect(unassignedList.ok).toBe(false);
    if (!unassignedList.ok) {
      expect(unassignedList.error).toBeInstanceOf(ForbiddenError);
    }

    const scopedList = await listUseCase.execute(adminCiledug);
    expect(scopedList.ok).toBe(true);
    if (scopedList.ok) {
      expect(scopedList.value.map((r) => r.id)).toEqual(["br-ciledug"]);
    }

    const superList = await listUseCase.execute(superAdmin);
    expect(superList.ok).toBe(true);
    if (superList.ok) {
      expect(superList.value).toHaveLength(2);
    }

    const meta = { ipAddress: null, userAgent: null };
    const crossDistrictProcess = await processUseCase.execute(
      adminCiledug,
      { requestId: "br-cipondoh", status: "DIPROSES", adminNotes: "Lintas kecamatan" },
      meta,
    );
    expect(crossDistrictProcess.ok).toBe(false);
    if (!crossDistrictProcess.ok) {
      expect(crossDistrictProcess.error).toBeInstanceOf(ForbiddenError);
      expect(crossDistrictProcess.error.statusCode).toBe(403);
      expect(crossDistrictProcess.error.message).toContain("memproses pengajuan layanan branding");
    }

    const ownDistrictProcess = await processUseCase.execute(
      adminCiledug,
      { requestId: "br-ciledug", status: "DIPROSES", adminNotes: "Sesuai wilayah" },
      meta,
    );
    expect(ownDistrictProcess.ok).toBe(true);
  });
});
