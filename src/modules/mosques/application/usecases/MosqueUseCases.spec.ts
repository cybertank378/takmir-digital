import { describe, expect, it } from "vitest";
import { ConflictError, ForbiddenError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import {
  NotificationCategory,
  PublicationStatus,
  VerificationStatus,
} from "@/libs/enums";
import { DownloadMosqueDocumentUseCase } from "@/modules/mosques/application/usecases/DownloadMosqueDocumentUseCase";
import { GetMosqueProfileUseCase } from "@/modules/mosques/application/usecases/GetMosqueProfileUseCase";
import { GetPengurusDashboardUseCase } from "@/modules/mosques/application/usecases/GetPengurusDashboardUseCase";
import { RequestMosquePublicationUseCase } from "@/modules/mosques/application/usecases/RequestMosquePublicationUseCase";
import { SaveMosqueProfileStepUseCase } from "@/modules/mosques/application/usecases/SaveMosqueProfileStepUseCase";
import { SubmitMosqueForVerificationUseCase } from "@/modules/mosques/application/usecases/SubmitMosqueForVerificationUseCase";
import { UploadMosqueDocumentUseCase } from "@/modules/mosques/application/usecases/UploadMosqueDocumentUseCase";
import {
  MosqueEntity,
  type MosqueProps,
} from "@/modules/mosques/domain/entities/MosqueEntity";
import type {
  MosqueDocumentStorageRecord,
  MosqueRepositoryPort,
  SaveProfileVersionInput,
} from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import type {
  WorkflowNotificationPort,
  WorkflowTransitionPayload,
} from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { AuditLogEntry, AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

function createMosqueProps(overrides: Partial<MosqueProps> = {}): MosqueProps {
  return {
    ltmnuCode: "LTMNU-367101-A1B2",
    name: "Masjid Al-Ittihad",
    popularName: null,
    type: "MASJID",
    foundedYear: 1965,
    simasRegistered: false,
    simasNumber: null,
    shortDescription: null,
    districtCode: "367101",
    districtName: "Tangerang",
    subDistrictCode: "3671011001",
    subDistrictName: "Sukasari",
    fullAddress: "Jl. Kisamaun No. 1",
    postalCode: null,
    googleMapsUrl: "https://maps.google.com/?q=-6.178,106.631",
    latitude: -6.178,
    longitude: 106.631,
    phone: "081234567890",
    email: null,
    founders: null,
    history: null,
    landStatus: "Wakaf",
    landAreaSqm: null,
    buildingStatus: null,
    aiwCertificateNumber: null,
    keNuanIdentity: "Masjid NU Struktural",
    fiqhMadzhab: null,
    aqidahGuideline: null,
    tasawufReference: null,
    strukturNu: ["MWCNU"],
    amaliahAswaja: ["QUNUT_SUBUH"],
    tradisiKegiatan: [],
    typology: "Masjid Agung",
    capacity: 1000,
    karakteristikLingkungan: ["PERKOTAAN_PADAT"],
    fungsiUtama: ["IBADAH_HARIAN_JUMAT"],
    documents: [],
    socialMedia: [],
    completionPercentage: 75,
    dataCompletionStatus: "DRAFT",
    verificationStatus: "DRAFT",
    publicationStatus: "BELUM_DIAJUKAN",
    version: 1,
    submittedAt: null,
    verifiedAt: null,
    ...overrides,
  };
}

describe("Mosques Application Use Cases", () => {
  const setup = (initialOverrides: Partial<MosqueProps> = {}) => {
    let mosque = MosqueEntity.reconstitute(
      "mosque-a",
      createMosqueProps(initialOverrides),
    );
    const versionHistories: SaveProfileVersionInput[] = [];
    const docs = new Map<string, MosqueDocumentStorageRecord>();
    const auditLogs: AuditLogEntry[] = [];
    const storedFiles = new Map<string, Uint8Array>();
    const notifications: Array<{
      readonly type: "SUBMISSION" | "APPROVAL" | "REJECTION";
      readonly payload: WorkflowTransitionPayload;
    }> = [];

    const repo: MosqueRepositoryPort = {
      async findById(id) {
        return id === mosque.id ? mosque : null;
      },
      async getDashboardSummary(id) {
        if (id !== mosque.id) return null;
        const dto = mosque.toProfileDTO();
        return {
          mosqueId: dto.id,
          mosqueName: dto.name,
          ltmnuCode: dto.ltmnuCode,
          simasNumber: dto.simasNumber,
          districtName: dto.districtName,
          subDistrictName: dto.subDistrictName,
          fullAddress: dto.fullAddress,
          type: dto.type,
          completionPercentage: dto.completionPercentage,
          dataCompletionStatus: dto.dataCompletionStatus,
          verificationStatus: dto.verificationStatus,
          publicationStatus: dto.publicationStatus,
          counts: {
            profileCompletion: dto.completionPercentage,
            takmirCount: 3,
            facilityCount: 12,
            activityAnsweredCount: 10,
          },
          recentActivities: [],
        };
      },
      async saveProfileWithVersionHistory(input) {
        mosque = input.mosque;
        versionHistories.push(input);
        return mosque;
      },
      async addDocument(input) {
        const record: MosqueDocumentStorageRecord = {
          id: `doc-${docs.size + 1}`,
          mosqueId: input.mosqueId,
          category: input.category,
          fileName: input.fileName,
          storageKey: input.storageKey,
          mimeType: input.mimeType,
          sizeBytes: input.sizeBytes,
          isPublic: input.isPublic,
          createdAt: new Date(),
        };
        docs.set(record.id, record);
        return record;
      },
      async findDocumentById(documentId) {
        return docs.get(documentId) ?? null;
      },
      async submitForVerification(input) {
        mosque = MosqueEntity.reconstitute(mosque.id, {
          ...mosque.toProfileDTO(),
          verificationStatus: "DIAJUKAN",
          submittedAt: new Date(),
        });
        void input;
      },
      async requestPublication(input) {
        mosque = MosqueEntity.reconstitute(mosque.id, {
          ...mosque.toProfileDTO(),
          publicationStatus: "MENUNGGU_PERSETUJUAN",
        });
        void input;
      },
    };

    const fileStorage: FileStorageInterface = {
      async save(bytes, ext) {
        const key = `uuid-${storedFiles.size + 1}.${ext}`;
        storedFiles.set(key, bytes);
        return { storageKey: key, sizeBytes: bytes.byteLength };
      },
      async read(key) {
        return storedFiles.get(key) ?? null;
      },
      async remove(key) {
        storedFiles.delete(key);
      },
    };

    const auditLogger: AuditLoggerPort = {
      async log(entry) {
        auditLogs.push(entry);
      },
    };

    const workflowNotifier: WorkflowNotificationPort = {
      async notifySubmission(payload) {
        notifications.push({ type: "SUBMISSION", payload });
      },
      async notifyApproval(payload) {
        notifications.push({ type: "APPROVAL", payload });
      },
      async notifyRejection(payload) {
        notifications.push({ type: "REJECTION", payload });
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
      repo,
      versionHistories,
      auditLogs,
      notifications,
      pengurusA,
      pengurusB,
      dashboardUseCase: new GetPengurusDashboardUseCase(repo),
      profileUseCase: new GetMosqueProfileUseCase(repo),
      saveStepUseCase: new SaveMosqueProfileStepUseCase(repo, auditLogger),
      uploadDocUseCase: new UploadMosqueDocumentUseCase(
        repo,
        fileStorage,
        auditLogger,
      ),
      downloadDocUseCase: new DownloadMosqueDocumentUseCase(repo, fileStorage),
      submitUseCase: new SubmitMosqueForVerificationUseCase(
        repo,
        auditLogger,
        workflowNotifier,
      ),
      requestPublicationUseCase: new RequestMosquePublicationUseCase(
        repo,
        auditLogger,
        workflowNotifier,
      ),
    };
  };

  it("enforces Anti-IDOR when Pengurus B attempts to edit Mosque A", async () => {
    // Arrange
    const { saveStepUseCase, pengurusB, auditLogs } = setup();

    // Act
    const res = await saveStepUseCase.execute(
      pengurusB,
      "mosque-a",
      {
        step: 5,
        socialMedia: [{ platform: "instagram", handleOrUrl: "@hijack" }],
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toBeInstanceOf(ForbiddenError);
    expect(auditLogs[0]?.action).toBe("MOSQUE_PROFILE_UPDATE_FORBIDDEN");
  });

  it("creates MosqueVersionHistory with incremented version when saving Step 1–5", async () => {
    // Arrange
    const {
      saveStepUseCase,
      dashboardUseCase,
      profileUseCase,
      pengurusA,
      versionHistories,
    } = setup();

    // Act
    const step1 = await saveStepUseCase.execute(
      pengurusA,
      "mosque-a",
      {
        step: 1,
        name: "Masjid Agung Al-Ittihad Tangerang",
        type: "MASJID",
        simasRegistered: true,
        simasNumber: "01.4.13.71.01.000001",
        districtCode: "367101",
        subDistrictCode: "3671011001",
        fullAddress: "Jl. Kisamaun No. 1",
        latitude: -6.178,
        longitude: 106.631,
        phone: "081234567890",
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    const dash = await dashboardUseCase.execute(pengurusA);
    const prof = await profileUseCase.execute(pengurusA);

    // Assert
    expect(step1.ok).toBe(true);
    if (step1.ok) {
      expect(step1.value.version).toBe(2);
    }
    expect(versionHistories).toHaveLength(1);
    expect(versionHistories[0]?.oldData.name).toBe("Masjid Al-Ittihad");
    expect(versionHistories[0]?.newData.name).toBe(
      "Masjid Agung Al-Ittihad Tangerang",
    );
    expect(dash.ok).toBe(true);
    expect(prof.ok).toBe(true);
  });

  it("rejects invalid coordinates on Step 1", async () => {
    // Arrange
    const { saveStepUseCase, pengurusA } = setup();

    // Act
    const res = await saveStepUseCase.execute(
      pengurusA,
      "mosque-a",
      {
        step: 1,
        name: "Masjid Test",
        type: "MASJID",
        simasRegistered: false,
        districtCode: "367101",
        subDistrictCode: "3671011001",
        fullAddress: "Jl. Test",
        latitude: 0,
        longitude: 0,
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toBeInstanceOf(ValidationError);
  });

  it("rejects oversized or spoofed magic-byte uploads and accepts valid PNG", async () => {
    // Arrange
    const { uploadDocUseCase, pengurusA } = setup();
    const spoofed = new TextEncoder().encode(
      "<html><script>alert(1)</script></html>",
    );
    const oversized = new Uint8Array(5 * 1024 * 1024 + 10);
    oversized[0] = 0xff;
    oversized[1] = 0xd8;
    oversized[2] = 0xff;
    const validPng = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);

    // Act
    const spoofedRes = await uploadDocUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "FOTO_UTAMA",
        fileName: "foto.png",
        bytes: spoofed,
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    const oversizedRes = await uploadDocUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "FOTO_UTAMA",
        fileName: "besar.jpg",
        bytes: oversized,
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    const validRes = await uploadDocUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "LOGO_MASJID",
        fileName: "logo.png",
        bytes: validPng,
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    // Assert
    expect(spoofedRes.ok).toBe(false);
    expect(oversizedRes.ok).toBe(false);
    expect(validRes.ok).toBe(true);
    if (validRes.ok) {
      expect(validRes.value.mimeType).toBe("image/png");
    }
  });

  it("blocks verification submission when status is TERVERIFIKASI or DALAM_PEMERIKSAAN and allows DRAFT with autonomous notification", async () => {
    // Arrange
    const verifiedSetup = setup({ verificationStatus: "TERVERIFIKASI" });
    const reviewingSetup = setup({ verificationStatus: "DALAM_PEMERIKSAAN" });
    const draftSetup = setup({ verificationStatus: "DRAFT" });

    // Act
    const resVerified = await verifiedSetup.submitUseCase.execute(
      verifiedSetup.pengurusA,
      "mosque-a",
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    const resReviewing = await reviewingSetup.submitUseCase.execute(
      reviewingSetup.pengurusA,
      "mosque-a",
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    const resDraft = await draftSetup.submitUseCase.execute(
      draftSetup.pengurusA,
      "mosque-a",
      {
        ipAddress: "127.0.0.1",
        userAgent: "Vitest",
      },
    );

    // Assert
    expect(resVerified.ok).toBe(false);
    expect(verifiedSetup.notifications).toHaveLength(0);
    expect(resReviewing.ok).toBe(false);
    expect(reviewingSetup.notifications).toHaveLength(0);
    expect(resDraft.ok).toBe(true);
    if (resDraft.ok) {
      expect(resDraft.value.status).toBe("DIAJUKAN");
    }
    expect(draftSetup.notifications).toHaveLength(1);
    expect(draftSetup.notifications[0]).toEqual({
      type: "SUBMISSION",
      payload: expect.objectContaining({
        category: NotificationCategory.VERIFICATION,
        mosqueId: "mosque-a",
        verificationStatus: VerificationStatus.DIAJUKAN,
      }),
    });
  });

  it("handles Step 2/3 saves, rejects PDF uploads, and enforces unauthenticated/missing mosque guards", async () => {
    // Arrange
    const {
      saveStepUseCase,
      uploadDocUseCase,
      dashboardUseCase,
      profileUseCase,
      submitUseCase,
      pengurusA,
      pengurusB,
    } = setup();
    const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
    const validPng = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);

    // Act & Assert — Step 2 & 3
    const step2 = await saveStepUseCase.execute(
      pengurusA,
      "mosque-a",
      {
        step: 2,
        keNuanIdentity: "Masjid NU Struktural",
        strukturNu: ["MWCNU"],
        amaliahAswaja: ["QUNUT_SUBUH"],
        tradisiKegiatan: [],
      },
      { ipAddress: null, userAgent: null },
    );
    const step3 = await saveStepUseCase.execute(
      pengurusA,
      "mosque-a",
      {
        step: 3,
        typology: "Masjid Jami'",
        capacity: 500,
        karakteristikLingkungan: ["PERKAMPUNGAN"],
        fungsiUtama: ["IBADAH_HARIAN_JUMAT"],
      },
      { ipAddress: null, userAgent: null },
    );
    expect(step2.ok).toBe(true);
    expect(step3.ok).toBe(true);

    // PDF rejected for all image-only document slots, valid image accepted for FOTO_PENGURUS_TAKMIR
    const pdfPhoto = await uploadDocUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "FOTO_UTAMA",
        fileName: "dokumen.pdf",
        bytes: pdfBytes,
      },
      { ipAddress: null, userAgent: null },
    );
    const pdfPengurus = await uploadDocUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "FOTO_PENGURUS_TAKMIR",
        fileName: "pengurus.pdf",
        bytes: pdfBytes,
      },
      { ipAddress: null, userAgent: null },
    );
    const validPengurus = await uploadDocUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "FOTO_PENGURUS_TAKMIR",
        fileName: "pengurus.png",
        bytes: validPng,
      },
      { ipAddress: null, userAgent: null },
    );
    expect(pdfPhoto.ok).toBe(false);
    expect(pdfPengurus.ok).toBe(false);
    expect(validPengurus.ok).toBe(true);

    // Unauthenticated & IDOR guards
    expect((await dashboardUseCase.execute(null)).ok).toBe(false);
    expect((await dashboardUseCase.execute(pengurusB)).ok).toBe(false);
    expect((await dashboardUseCase.execute(pengurusA, "mosque-b")).ok).toBe(false);
    expect((await profileUseCase.execute(null)).ok).toBe(false);
    expect((await profileUseCase.execute(pengurusB)).ok).toBe(false);
    expect(
      (
        await saveStepUseCase.execute(
          null,
          "mosque-a",
          { step: 5, socialMedia: [] },
          { ipAddress: null, userAgent: null },
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await uploadDocUseCase.execute(
          null,
          {
            mosqueId: "mosque-a",
            category: "FOTO_UTAMA",
            fileName: "a.png",
            bytes: new Uint8Array([1]),
          },
          { ipAddress: null, userAgent: null },
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await submitUseCase.execute(null, "mosque-a", {
          ipAddress: null,
          userAgent: null,
        })
      ).ok,
    ).toBe(false);
    expect(
      (
        await submitUseCase.execute(pengurusB, "mosque-a", {
          ipAddress: null,
          userAgent: null,
        })
      ).ok,
    ).toBe(false);
  });

  it("blocks PENGURUS_MASJID edits during active review and resets TERVERIFIKASI to DRAFT on revision", async () => {
    for (const status of [
      "DIAJUKAN",
      "DALAM_PEMERIKSAAN",
      "DIREKOMENDASIKAN",
    ] as const) {
      const { saveStepUseCase, pengurusA } = setup({
        verificationStatus: status,
      });
      const res = await saveStepUseCase.execute(
        pengurusA,
        "mosque-a",
        {
          step: 5,
          socialMedia: [{ platform: "instagram", handleOrUrl: "@locked" }],
        },
        { ipAddress: "127.0.0.1", userAgent: "Vitest" },
      );

      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.error).toBeInstanceOf(ConflictError);
      }
    }

    const verifiedSetup = setup({
      verificationStatus: "TERVERIFIKASI",
      version: 2,
    });
    const revisionRes = await verifiedSetup.saveStepUseCase.execute(
      verifiedSetup.pengurusA,
      "mosque-a",
      {
        step: 5,
        socialMedia: [{ platform: "instagram", handleOrUrl: "@revised" }],
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );

    expect(revisionRes.ok).toBe(true);
    if (revisionRes.ok) {
      expect(revisionRes.value.verificationStatus).toBe("DRAFT");
      expect(revisionRes.value.version).toBe(3);
    }
    expect(verifiedSetup.versionHistories).toHaveLength(1);
    expect(verifiedSetup.versionHistories[0]?.reason).toContain(
      "pasca-verifikasi",
    );
  });

  it("enforces auth before lookup and Anti-IDOR on DownloadMosqueDocumentUseCase", async () => {
    const { uploadDocUseCase, downloadDocUseCase, pengurusA, pengurusB } =
      setup();
    const validPng = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    const uploaded = await uploadDocUseCase.execute(
      pengurusA,
      {
        mosqueId: "mosque-a",
        category: "FOTO_UTAMA",
        fileName: "foto masjid.png",
        bytes: validPng,
      },
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    expect(uploaded.ok).toBe(true);
    if (!uploaded.ok) return;

    const unauth = await downloadDocUseCase.execute(null, "non-existent-id");
    expect(unauth.ok).toBe(false);
    if (!unauth.ok) expect(unauth.error.code).toBe("UNAUTHORIZED");

    const idor = await downloadDocUseCase.execute(pengurusB, uploaded.value.id);
    expect(idor.ok).toBe(false);
    if (!idor.ok) expect(idor.error).toBeInstanceOf(ForbiddenError);

    const okRes = await downloadDocUseCase.execute(
      pengurusA,
      uploaded.value.id,
    );
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.value.safeFileName).toBe("foto_masjid.png");
      expect(okRes.value.mimeType).toBe("image/png");
    }
  });

  it("allows PENGURUS_MASJID to request publication only after TERVERIFIKASI and dispatches autonomous notification", async () => {
    const draftSetup = setup({
      verificationStatus: "DRAFT",
      publicationStatus: "BELUM_DIAJUKAN",
    });
    const draftRes = await draftSetup.requestPublicationUseCase.execute(
      draftSetup.pengurusA,
      "mosque-a",
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    expect(draftRes.ok).toBe(false);
    expect(draftSetup.notifications).toHaveLength(0);

    const verifiedSetup = setup({
      verificationStatus: "TERVERIFIKASI",
      publicationStatus: "BELUM_DIAJUKAN",
    });
    const okRes = await verifiedSetup.requestPublicationUseCase.execute(
      verifiedSetup.pengurusA,
      "mosque-a",
      { ipAddress: "127.0.0.1", userAgent: "Vitest" },
    );
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.value.publicationStatus).toBe("MENUNGGU_PERSETUJUAN");
    }
    expect(verifiedSetup.notifications).toHaveLength(1);
    expect(verifiedSetup.notifications[0]).toEqual({
      type: "SUBMISSION",
      payload: expect.objectContaining({
        category: NotificationCategory.PUBLICATION,
        mosqueId: "mosque-a",
        ltmnuCode: "LTMNU-367101-A1B2",
        publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
      }),
    });
  });
});