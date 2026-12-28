import { describe, expect, it, vi } from "vitest";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import { NotificationCategory, PapanisasiStatus, UserRole, VerificationStatus } from "@/libs/enums";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import { CreatePapanisasiUseCase } from "@/modules/papanisasi/application/usecases/CreatePapanisasiUseCase";
import { ReviewPapanisasiUseCase } from "@/modules/papanisasi/application/usecases/ReviewPapanisasiUseCase";
import type { PapanisasiRepositoryPort } from "@/modules/papanisasi/domain/interfaces/PapanisasiInterfaces";
import type { PapanisasiRequestRecord } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";
import type { AuditLoggerPort } from "@/security/auditLogger";

function createRecord(overrides: Partial<PapanisasiRequestRecord> = {}): PapanisasiRequestRecord {
  const now = new Date("2026-12-13T06:00:00Z");
  return {
    id: "11111111-1111-4111-8111-111111111111",
    mosqueId: "22222222-2222-4222-8222-222222222222",
    mosqueName: "Masjid Al-Fattah",
    mosqueLtmnuCode: "LTMNU-TNG-001",
    mosqueDistrictCode: "367106",
    mosqueDistrictName: "Cipondoh",
    submittedById: "33333333-3333-4333-8333-333333333333",
    submittedByName: "Admin LTMNU",
    positionDescription: "Dipasang di sisi kanan gerbang utama menghadap jalan raya.",
    status: PapanisasiStatus.MENUNGGU_PERSETUJUAN,
    submittedAt: now,
    reviewedById: null,
    reviewedByName: null,
    reviewedAt: null,
    reviewNotes: null,
    photos: [
      {
        id: "44444444-4444-4444-8444-444444444444",
        papanisasiRequestId: "11111111-1111-4111-8111-111111111111",
        mosqueId: "22222222-2222-4222-8222-222222222222",
        storageKey: "papanisasi-photos/22222222/photo-1.jpg",
        fileName: "posisi-plang.jpg",
        mimeType: "image/jpeg",
        sizeBytes: 1024,
        sortOrder: 0,
        createdAt: now,
      },
    ],
    ...overrides,
  };
}

function createMocks() {
  const repo: PapanisasiRepositoryPort = {
    findMosqueEligibility: vi.fn(async () => ({
      id: "22222222-2222-4222-8222-222222222222",
      name: "Masjid Al-Fattah",
      ltmnuCode: "LTMNU-TNG-001",
      districtCode: "367106",
      verificationStatus: VerificationStatus.TERVERIFIKASI,
    })),
    hasActiveRequestForMosque: vi.fn(async () => false),
    createWithPhotos: vi.fn(async () => createRecord()),
    findById: vi.fn(async () => createRecord()),
    paginate: vi.fn(async () => ({ items: [createRecord()], total: 1 })),
    review: vi.fn(async (input) =>
      createRecord({
        status: input.decision,
        reviewedById: input.reviewedById,
        reviewedByName: "Super Admin",
        reviewedAt: input.reviewedAt,
        reviewNotes: input.reviewNotes,
      }),
    ),
    findPhotoById: vi.fn(async () => createRecord().photos[0] ?? null),
  };

  const fileStorage: FileStorageInterface = {
    save: vi.fn(async () => ({
      storageKey: "papanisasi-photos/22222222/photo-1.jpg",
      sizeBytes: 1024,
    })),
    read: vi.fn(async () => new Uint8Array([1, 2, 3])),
    remove: vi.fn(async () => {}),
  };

  const auditLogger: AuditLoggerPort = {
    log: vi.fn(async () => {}),
  };

  const notifier: WorkflowNotificationPort = {
    notifySubmission: vi.fn(async () => {}),
    notifyApproval: vi.fn(async () => {}),
    notifyRejection: vi.fn(async () => {}),
  };

  return { repo, fileStorage, auditLogger, notifier };
}

describe("PapanisasiUseCases", () => {
  it("Admin LTMNU dapat mengajukan papanisasi, menyimpan foto, audit log, dan memicu notifikasi ke SUPER_ADMIN", async () => {
    const { repo, fileStorage, auditLogger, notifier } = createMocks();
    const useCase = new CreatePapanisasiUseCase(repo, fileStorage, auditLogger, notifier);

    const res = await useCase.execute(
      {
        userId: "33333333-3333-4333-8333-333333333333",
        role: UserRole.ADMIN_LTMNU,
        name: "Admin",
        districtCode: "367106",
      },
      {
        mosqueId: "22222222-2222-4222-8222-222222222222",
        positionDescription: "Dipasang di sisi kanan gerbang utama menghadap jalan raya.",
        files: [
          {
            fileName: "posisi-plang.jpg",
            mimeType: "image/jpeg",
            sizeBytes: 1024,
            buffer: Buffer.from("fake-jpg"),
          },
        ],
      },
    );

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.photos[0]?.url).toBe("/api/files/44444444-4444-4444-8444-444444444444");
    }
    expect(fileStorage.save).toHaveBeenCalledTimes(1);
    expect(auditLogger.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: "PAPANISASI_REQUEST_SUBMITTED" }),
    );
    expect(notifier.notifySubmission).toHaveBeenCalledTimes(2);
    expect(notifier.notifySubmission).toHaveBeenCalledWith(
      expect.objectContaining({
        category: NotificationCategory.BRANDING,
        papanisasiStatus: PapanisasiStatus.MENUNGGU_PERSETUJUAN,
        actionUrl: "/dashboard/papanisasi",
        targetRoles: [UserRole.SUPER_ADMIN],
      }),
    );
    expect(notifier.notifySubmission).toHaveBeenCalledWith(
      expect.objectContaining({
        category: NotificationCategory.BRANDING,
        papanisasiStatus: PapanisasiStatus.MENUNGGU_PERSETUJUAN,
        actionUrl: "/dashboard/facilities",
        targetRoles: [UserRole.PENGURUS_MASJID],
      }),
    );
  });

  it("menolak pengajuan dari role yang tidak berwenang (PENGURUS_MASJID)", async () => {
    const { repo, fileStorage, auditLogger, notifier } = createMocks();
    const useCase = new CreatePapanisasiUseCase(repo, fileStorage, auditLogger, notifier);

    const res = await useCase.execute(
      { userId: "u-pengurus", role: UserRole.PENGURUS_MASJID },
      {
        mosqueId: "22222222-2222-4222-8222-222222222222",
        positionDescription: "Dipasang di gerbang depan masjid.",
        files: [
          {
            fileName: "posisi-plang.jpg",
            mimeType: "image/jpeg",
            sizeBytes: 1024,
            buffer: Buffer.from("fake-jpg"),
          },
        ],
      },
    );

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.statusCode).toBe(403);
  });

  it("Super Admin dapat menyetujui papanisasi dan memicu notifyApproval ke pengaju & pengurus", async () => {
    const { repo, auditLogger, notifier } = createMocks();
    const useCase = new ReviewPapanisasiUseCase(repo, auditLogger, notifier);

    const res = await useCase.execute(
      { userId: "99999999-9999-4999-8999-999999999999", role: UserRole.SUPER_ADMIN },
      {
        papanisasiRequestId: "11111111-1111-4111-8111-111111111111",
        decision: "DISETUJUI",
        reviewNotes: "Posisi plang sudah strategis dan sesuai standar LTMNU.",
      },
    );

    expect(res.ok).toBe(true);
    expect(auditLogger.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: "PAPANISASI_REQUEST_DISETUJUI" }),
    );
    expect(notifier.notifyApproval).toHaveBeenCalledWith(
      expect.objectContaining({
        papanisasiStatus: PapanisasiStatus.DISETUJUI,
        actionUrl: "/dashboard/papanisasi",
        targetUserIds: ["33333333-3333-4333-8333-333333333333"],
        targetRoles: [UserRole.PENGURUS_MASJID],
      }),
    );
  });

  it("Super Admin wajib mengisi catatan saat memutuskan PERLU_REVISI dan memicu notifyRejection", async () => {
    const { repo, auditLogger, notifier } = createMocks();
    const useCase = new ReviewPapanisasiUseCase(repo, auditLogger, notifier);

    const invalidRes = await useCase.execute(
      { userId: "99999999-9999-4999-8999-999999999999", role: UserRole.SUPER_ADMIN },
      {
        papanisasiRequestId: "11111111-1111-4111-8111-111111111111",
        decision: "PERLU_REVISI",
        reviewNotes: "ok",
      },
    );
    expect(invalidRes.ok).toBe(false);

    const validRes = await useCase.execute(
      { userId: "99999999-9999-4999-8999-999999999999", role: UserRole.SUPER_ADMIN },
      {
        papanisasiRequestId: "11111111-1111-4111-8111-111111111111",
        decision: "PERLU_REVISI",
        reviewNotes: "Mohon unggah foto posisi dari sudut depan jalan.",
      },
    );
    expect(validRes.ok).toBe(true);
    expect(notifier.notifyRejection).toHaveBeenCalledWith(
      expect.objectContaining({
        papanisasiStatus: PapanisasiStatus.PERLU_REVISI,
        actionUrl: "/dashboard/papanisasi",
      }),
    );
  });

  it("menolak ADMIN_LTMNU mengajukan papanisasi untuk masjid di luar kecamatannya", async () => {
    const { repo, fileStorage, auditLogger, notifier } = createMocks();
    const useCase = new CreatePapanisasiUseCase(repo, fileStorage, auditLogger, notifier);

    const denied = await useCase.execute(
      {
        userId: "33333333-3333-4333-8333-333333333333",
        role: UserRole.ADMIN_LTMNU,
        districtCode: "367101",
      },
      {
        mosqueId: "22222222-2222-4222-8222-222222222222",
        positionDescription: "Dipasang di sisi kanan gerbang utama menghadap jalan raya.",
        files: [
          {
            fileName: "posisi-plang.jpg",
            mimeType: "image/jpeg",
            sizeBytes: 1024,
            buffer: Buffer.from([1, 2, 3]),
          },
        ],
      },
    );

    expect(denied.ok).toBe(false);
    if (!denied.ok) {
      expect(denied.error.statusCode).toBe(403);
    }
  });
});
