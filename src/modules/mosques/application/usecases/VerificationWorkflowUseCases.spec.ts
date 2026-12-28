import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/core/errors/DomainError";
import {
  AccountStatus,
  NotificationCategory,
  PublicationStatus,
  UserRole,
  VerificationStatus,
} from "@/libs/enums";
import { DecideRegistrationAccountUseCase } from "@/modules/mosques/application/usecases/DecideRegistrationAccountUseCase";
import { GetMosqueVersionDiffUseCase } from "@/modules/mosques/application/usecases/GetMosqueVersionDiffUseCase";
import { ListMosquesAdminUseCase } from "@/modules/mosques/application/usecases/ListMosquesAdminUseCase";
import { StartMosqueReviewUseCase } from "@/modules/mosques/application/usecases/StartMosqueReviewUseCase";
import { SubmitAdminRecommendationUseCase } from "@/modules/mosques/application/usecases/SubmitAdminRecommendationUseCase";
import { SuperAdminDecidePublicationUseCase } from "@/modules/mosques/application/usecases/SuperAdminDecidePublicationUseCase";
import { SuperAdminDecideVerificationUseCase } from "@/modules/mosques/application/usecases/SuperAdminDecideVerificationUseCase";
import type { MosqueVerificationRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type {
  DomainPublicationStatus,
  DomainVerificationStatus,
} from "@/modules/mosques/domain/types/MosqueTypes";
import type {
  WorkflowNotificationPort,
  WorkflowTransitionPayload,
} from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("2-Stage Verification, Segregation of Duties & Publication Use Cases", () => {
  const setup = (
    initialVerification: DomainVerificationStatus = "DIAJUKAN",
    initialPublication: DomainPublicationStatus = "BELUM_DIAJUKAN",
  ) => {
    let verificationStatus: DomainVerificationStatus = initialVerification;
    let publicationStatus: DomainPublicationStatus = initialPublication;
    const txLogs: string[] = [];
    const notifications: Array<{
      readonly type: "SUBMISSION" | "APPROVAL" | "REJECTION";
      readonly payload: WorkflowTransitionPayload;
    }> = [];

    const repo: MosqueVerificationRepositoryPort = {
      async findMosqueStatuses(mosqueId) {
        if (mosqueId !== "mosque-1") return null;
        return {
          id: "mosque-1",
          districtCode: "367106",
          verificationStatus,
          publicationStatus,
        };
      },
      async transitionVerificationAtomic(input) {
        verificationStatus = input.toStatus;
        txLogs.push(`${input.fromStatus}->${input.toStatus}:${input.auditAction}`);
        if (input.toStatus === VerificationStatus.TERVERIFIKASI) {
          return { ltmnuCode: "LTMNU-MA-T1 367106100700001" };
        }
        return undefined;
      },
      async decidePublicationAtomic(input) {
        publicationStatus = input.decision;
        txLogs.push(`PUB:${input.decision}`);
      },
      async listMosquesAdmin() {
        return [];
      },
      async listVersionHistories() {
        return [
          {
            id: "vh-1",
            version: 2,
            changedByName: "Takmir A",
            reason: "Update Nama",
            oldData: { name: "Masjid A" },
            newData: { name: "Masjid A Baru" },
            createdAt: new Date(),
          },
        ];
      },
      async listRegistrations() {
        return [];
      },
      async listRegistrationsPaginated() {
        return {
          items: [],
          total: 0,
          page: 1,
          pageSize: 10,
          totalPages: 1,
          stats: { total: 0, waiting: 0, active: 0, rejected: 0 },
        };
      },
      async decideRegistrationAccount(input) {
        if (input.userId !== "reg-1") return null;
        return { id: input.userId, status: input.decision };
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

    const adminLtmnu: AuthenticatedActor = {
      userId: "admin-1",
      role: "ADMIN_LTMNU",
      mosqueId: null,
      districtCode: "367106",
      sessionVersion: 1,
      name: "Admin LTMNU",
      email: "admin@ltmnu.or.id",
    };

    const superAdmin: AuthenticatedActor = {
      userId: "super-1",
      role: "SUPER_ADMIN",
      mosqueId: null,
      sessionVersion: 1,
      name: "Super Admin",
      email: "super@ltmnu.or.id",
    };

    const pengurus: AuthenticatedActor = {
      userId: "pengurus-1",
      role: "PENGURUS_MASJID",
      mosqueId: "mosque-1",
      sessionVersion: 1,
      name: "Pengurus",
      email: "p@masjid.or.id",
    };

    return {
      txLogs,
      notifications,
      adminLtmnu,
      superAdmin,
      pengurus,
      getStatuses: () => ({ verificationStatus, publicationStatus }),
      startReview: new StartMosqueReviewUseCase(repo, "salt"),
      recommend: new SubmitAdminRecommendationUseCase(repo, "salt", workflowNotifier),
      decideVerification: new SuperAdminDecideVerificationUseCase(repo, "salt", workflowNotifier),
      decidePublication: new SuperAdminDecidePublicationUseCase(repo, "salt", workflowNotifier),
      listAdmin: new ListMosquesAdminUseCase(repo),
      versionDiff: new GetMosqueVersionDiffUseCase(repo),
      decideRegistration: new DecideRegistrationAccountUseCase(repo, "salt", workflowNotifier),
    };
  };

  it("executes full 2-stage workflow: DIAJUKAN -> DALAM_PEMERIKSAAN -> DIREKOMENDASIKAN -> TERVERIFIKASI -> DISETUJUI", async () => {
    // Arrange
    const {
      startReview,
      recommend,
      decideVerification,
      decidePublication,
      adminLtmnu,
      superAdmin,
      getStatuses,
      txLogs,
      notifications,
    } = setup("DIAJUKAN");
    const meta = { ipAddress: "127.0.0.1", userAgent: "Vitest" };

    // Act
    const r1 = await startReview.execute(adminLtmnu, "mosque-1", meta);
    const r2 = await recommend.execute(
      adminLtmnu,
      {
        mosqueId: "mosque-1",
        decision: "DIREKOMENDASIKAN",
        notes: "Dokumen lengkap",
      },
      meta,
    );
    const r3 = await decideVerification.execute(
      superAdmin,
      {
        mosqueId: "mosque-1",
        decision: "TERVERIFIKASI",
        notes: "Disetujui",
      },
      meta,
    );
    const r4 = await decidePublication.execute(
      superAdmin,
      {
        mosqueId: "mosque-1",
        decision: "DISETUJUI",
        notes: "Layak tayang di portal publik",
      },
      meta,
    );

    // Assert
    expect(r1.ok).toBe(true);
    expect(r2.ok).toBe(true);
    expect(r3.ok).toBe(true);
    if (r3.ok) {
      expect(r3.value.ltmnuCode).toBe("LTMNU-MA-T1 367106100700001");
    }
    expect(r4.ok).toBe(true);
    expect(getStatuses()).toEqual({
      verificationStatus: "TERVERIFIKASI",
      publicationStatus: "DISETUJUI",
    });
    expect(txLogs).toHaveLength(4);
    expect(notifications.map((entry) => entry.type)).toEqual([
      "SUBMISSION",
      "APPROVAL",
      "APPROVAL",
    ]);
    expect(notifications[0]?.payload).toEqual(
      expect.objectContaining({
        category: NotificationCategory.VERIFICATION,
        mosqueId: "mosque-1",
        verificationStatus: VerificationStatus.DIREKOMENDASIKAN,
        targetRoles: [UserRole.SUPER_ADMIN],
      }),
    );
    expect(notifications[1]?.payload).toEqual(
      expect.objectContaining({
        category: NotificationCategory.VERIFICATION,
        mosqueId: "mosque-1",
        ltmnuCode: "LTMNU-MA-T1 367106100700001",
        verificationStatus: VerificationStatus.TERVERIFIKASI,
      }),
    );
    expect(notifications[2]?.payload).toEqual(
      expect.objectContaining({
        category: NotificationCategory.PUBLICATION,
        mosqueId: "mosque-1",
        publicationStatus: PublicationStatus.DISETUJUI,
      }),
    );
  });

  it("enforces Segregation of Duties: rejects ADMIN_LTMNU from final verification & publication", async () => {
    // Arrange
    const { decideVerification, decidePublication, adminLtmnu } = setup("DIREKOMENDASIKAN");
    const meta = { ipAddress: null, userAgent: null };

    // Act
    const verForbidden = await decideVerification.execute(
      adminLtmnu,
      { mosqueId: "mosque-1", decision: "TERVERIFIKASI", notes: "Bypass" },
      meta,
    );
    const pubForbidden = await decidePublication.execute(
      adminLtmnu,
      { mosqueId: "mosque-1", decision: "DISETUJUI", notes: "Bypass" },
      meta,
    );

    // Assert
    expect(verForbidden.ok).toBe(false);
    if (!verForbidden.ok) expect(verForbidden.error).toBeInstanceOf(ForbiddenError);
    expect(pubForbidden.ok).toBe(false);
    if (!pubForbidden.ok) expect(pubForbidden.error).toBeInstanceOf(ForbiddenError);
  });

  it("enforces mandatory notes on PERLU_REVISI, DITOLAK, and publication, plus diff & registration approval", async () => {
    // Arrange
    const {
      recommend,
      decideVerification,
      decidePublication,
      listAdmin,
      versionDiff,
      decideRegistration,
      adminLtmnu,
      superAdmin,
      pengurus,
      notifications,
    } = setup("DALAM_PEMERIKSAAN");
    const meta = { ipAddress: null, userAgent: null };

    // Act & Assert
    expect(
      (
        await recommend.execute(
          adminLtmnu,
          { mosqueId: "mosque-1", decision: "PERLU_REVISI", notes: "  " },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await decideVerification.execute(
          superAdmin,
          { mosqueId: "mosque-1", decision: "DITOLAK", notes: "" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await decidePublication.execute(
          superAdmin,
          { mosqueId: "mosque-1", decision: "DISETUJUI", notes: "" },
          meta,
        )
      ).ok,
    ).toBe(false);

    expect((await listAdmin.execute(pengurus, {})).ok).toBe(false);
    expect((await listAdmin.execute(adminLtmnu, {})).ok).toBe(true);

    const diffRes = await versionDiff.execute(pengurus, "mosque-1");
    expect(diffRes.ok).toBe(true);
    if (diffRes.ok) {
      expect(diffRes.value[0]?.diffs).toHaveLength(1);
    }

    const rejectNoNote = await decideRegistration.execute(
      adminLtmnu,
      { userId: "reg-1", decision: "DITOLAK", notes: "" },
      meta,
    );
    const approveReg = await decideRegistration.execute(
      adminLtmnu,
      { userId: "reg-1", decision: "AKTIF", notes: "Valid" },
      meta,
    );
    expect(rejectNoNote.ok).toBe(false);
    expect(approveReg.ok).toBe(true);
    expect(notifications).toContainEqual({
      type: "APPROVAL",
      payload: expect.objectContaining({
        category: NotificationCategory.ACCOUNT,
        accountStatus: AccountStatus.AKTIF,
        targetUserIds: ["reg-1"],
        notes: "Valid",
      }),
    });
  });

  it("handles unauthenticated, forbidden, and not-found branches across verification use cases", async () => {
    const {
      startReview,
      recommend,
      decideVerification,
      decidePublication,
      versionDiff,
      decideRegistration,
      adminLtmnu,
      superAdmin,
      pengurus,
    } = setup("DIAJUKAN", "BELUM_DIAJUKAN");
    const meta = { ipAddress: "127.0.0.1", userAgent: "vitest" };

    // Unauthenticated (null actor)
    expect((await startReview.execute(null, "mosque-1", meta)).ok).toBe(false);
    expect(
      (
        await recommend.execute(
          null,
          { mosqueId: "mosque-1", decision: "DIREKOMENDASIKAN", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await decideVerification.execute(
          null,
          { mosqueId: "mosque-1", decision: "TERVERIFIKASI", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await decidePublication.execute(
          null,
          { mosqueId: "mosque-1", decision: "DISETUJUI", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect((await versionDiff.execute(null, "mosque-1")).ok).toBe(false);
    expect(
      (
        await decideRegistration.execute(
          null,
          { userId: "reg-1", decision: "AKTIF", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);

    // Forbidden roles / cross-mosque ownership
    expect((await startReview.execute(pengurus, "mosque-1", meta)).ok).toBe(false);
    expect(
      (
        await recommend.execute(
          pengurus,
          { mosqueId: "mosque-1", decision: "DIREKOMENDASIKAN", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await decideRegistration.execute(
          pengurus,
          { userId: "reg-1", decision: "AKTIF", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect((await versionDiff.execute(pengurus, "other-mosque")).ok).toBe(false);
    expect((await versionDiff.execute(adminLtmnu, "mosque-1")).ok).toBe(true);

    // Not found targets & invalid status transitions
    expect((await startReview.execute(adminLtmnu, "missing", meta)).ok).toBe(false);
    expect(
      (
        await recommend.execute(
          adminLtmnu,
          { mosqueId: "missing", decision: "DIREKOMENDASIKAN", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await decideVerification.execute(
          superAdmin,
          { mosqueId: "missing", decision: "TERVERIFIKASI", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await decidePublication.execute(
          superAdmin,
          { mosqueId: "missing", decision: "DISETUJUI", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await decideRegistration.execute(
          adminLtmnu,
          { userId: "missing", decision: "AKTIF", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);

    // Illegal state transitions
    expect(
      (
        await recommend.execute(
          adminLtmnu,
          { mosqueId: "mosque-1", decision: "DIREKOMENDASIKAN", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await decideVerification.execute(
          superAdmin,
          { mosqueId: "mosque-1", decision: "TERVERIFIKASI", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
    expect(
      (
        await decidePublication.execute(
          superAdmin,
          { mosqueId: "mosque-1", decision: "DISETUJUI", notes: "ok" },
          meta,
        )
      ).ok,
    ).toBe(false);
  });

  it("covers PERLU_REVISI, DITOLAK, and publication/registration rejection happy paths", async () => {
    const {
      startReview,
      recommend,
      decideVerification,
      adminLtmnu,
      superAdmin,
      getStatuses,
      notifications,
    } = setup("PERLU_REVISI", "BELUM_DIAJUKAN");
    const meta = { ipAddress: "127.0.0.1", userAgent: "vitest" };

    // Start review from PERLU_REVISI
    expect((await startReview.execute(adminLtmnu, "mosque-1", meta)).ok).toBe(true);
    expect(getStatuses().verificationStatus).toBe("DALAM_PEMERIKSAAN");

    // Admin recommends PERLU_REVISI
    expect(
      (
        await recommend.execute(
          adminLtmnu,
          {
            mosqueId: "mosque-1",
            decision: "PERLU_REVISI",
            notes: "Dokumen SK kurang jelas",
          },
          meta,
        )
      ).ok,
    ).toBe(true);
    expect(getStatuses().verificationStatus).toBe("PERLU_REVISI");

    // Re-review -> DIREKOMENDASIKAN -> Super Admin PERLU_REVISI
    expect((await startReview.execute(adminLtmnu, "mosque-1", meta)).ok).toBe(true);
    expect(
      (
        await recommend.execute(
          adminLtmnu,
          {
            mosqueId: "mosque-1",
            decision: "DIREKOMENDASIKAN",
            notes: "Sudah lengkap",
          },
          meta,
        )
      ).ok,
    ).toBe(true);
    expect(
      (
        await decideVerification.execute(
          superAdmin,
          {
            mosqueId: "mosque-1",
            decision: "PERLU_REVISI",
            notes: "Perlu stempel basah",
          },
          meta,
        )
      ).ok,
    ).toBe(true);
    expect(getStatuses().verificationStatus).toBe("PERLU_REVISI");

    // Re-review -> DIREKOMENDASIKAN -> Super Admin DITOLAK
    expect((await startReview.execute(adminLtmnu, "mosque-1", meta)).ok).toBe(true);
    expect(
      (
        await recommend.execute(
          adminLtmnu,
          {
            mosqueId: "mosque-1",
            decision: "DIREKOMENDASIKAN",
            notes: "Diajukan ulang",
          },
          meta,
        )
      ).ok,
    ).toBe(true);
    expect(
      (
        await decideVerification.execute(
          superAdmin,
          {
            mosqueId: "mosque-1",
            decision: "DITOLAK",
            notes: "Tidak memenuhi syarat administratif",
          },
          meta,
        )
      ).ok,
    ).toBe(true);
    expect(getStatuses().verificationStatus).toBe("DITOLAK");
    expect(notifications.map((entry) => entry.type)).toEqual([
      "REJECTION",
      "SUBMISSION",
      "REJECTION",
      "SUBMISSION",
      "REJECTION",
    ]);

    // Super Admin rejects publication on TERVERIFIKASI mosque
    const pubSetup = setup("TERVERIFIKASI", "MENUNGGU_PERSETUJUAN");
    const nullMeta = { ipAddress: null, userAgent: null };
    expect((await pubSetup.startReview.execute(pubSetup.adminLtmnu, "mosque-1", nullMeta)).ok).toBe(
      false,
    );
    expect(
      (
        await pubSetup.decidePublication.execute(
          pubSetup.superAdmin,
          {
            mosqueId: "mosque-1",
            decision: "DITOLAK",
            notes: "Foto utama belum sesuai standar",
          },
          nullMeta,
        )
      ).ok,
    ).toBe(true);
    expect(pubSetup.getStatuses().publicationStatus).toBe("DITOLAK");
    expect(pubSetup.notifications).toContainEqual({
      type: "REJECTION",
      payload: expect.objectContaining({
        category: NotificationCategory.PUBLICATION,
        mosqueId: "mosque-1",
        publicationStatus: PublicationStatus.DITOLAK,
      }),
    });

    // Verify null IP metadata on review -> recommend -> superAdmin approve & registration rejection
    const nullIpSetup = setup("DIAJUKAN", "BELUM_DIAJUKAN");
    expect(
      (await nullIpSetup.startReview.execute(nullIpSetup.adminLtmnu, "mosque-1", nullMeta)).ok,
    ).toBe(true);
    expect(
      (
        await nullIpSetup.recommend.execute(
          nullIpSetup.adminLtmnu,
          {
            mosqueId: "mosque-1",
            decision: "DIREKOMENDASIKAN",
            notes: "Lengkap tanpa catatan IP",
          },
          nullMeta,
        )
      ).ok,
    ).toBe(true);
    expect(
      (
        await nullIpSetup.decideVerification.execute(
          nullIpSetup.superAdmin,
          {
            mosqueId: "mosque-1",
            decision: "TERVERIFIKASI",
            notes: "Sah tanpa catatan IP",
          },
          nullMeta,
        )
      ).ok,
    ).toBe(true);
    expect(
      (
        await nullIpSetup.decideRegistration.execute(
          nullIpSetup.adminLtmnu,
          {
            userId: "reg-1",
            decision: "DITOLAK",
            notes: "Data KTP tidak sesuai",
          },
          nullMeta,
        )
      ).ok,
    ).toBe(true);
    expect(nullIpSetup.notifications).toContainEqual({
      type: "REJECTION",
      payload: expect.objectContaining({
        category: NotificationCategory.ACCOUNT,
        accountStatus: AccountStatus.DITOLAK,
        targetUserIds: ["reg-1"],
        notes: "Data KTP tidak sesuai",
      }),
    });
  });

  it("rejects ADMIN_LTMNU from reviewing or recommending mosques outside their assigned district", async () => {
    const { startReview, recommend, adminLtmnu } = setup("DIAJUKAN");
    const otherDistrictAdmin: AuthenticatedActor = {
      ...adminLtmnu,
      userId: "admin-other",
      districtCode: "367101",
    };
    const meta = { ipAddress: "127.0.0.1", userAgent: "Vitest" };

    const reviewDenied = await startReview.execute(otherDistrictAdmin, "mosque-1", meta);
    expect(reviewDenied.ok).toBe(false);
    if (!reviewDenied.ok) {
      expect(reviewDenied.error).toBeInstanceOf(ForbiddenError);
    }

    const recommendSetup = setup("DALAM_PEMERIKSAAN");
    const recommendDenied = await recommendSetup.recommend.execute(
      otherDistrictAdmin,
      {
        mosqueId: "mosque-1",
        decision: "DIREKOMENDASIKAN",
        notes: "Lintas kecamatan",
      },
      meta,
    );
    expect(recommendDenied.ok).toBe(false);
    if (!recommendDenied.ok) {
      expect(recommendDenied.error).toBeInstanceOf(ForbiddenError);
    }

    const allowedReview = await startReview.execute(adminLtmnu, "mosque-1", meta);
    expect(allowedReview.ok).toBe(true);
    const dummyRecommendCheck = await recommend.execute(
      otherDistrictAdmin,
      { mosqueId: "mosque-1", decision: "PERLU_REVISI", notes: "Test" },
      meta,
    );
    expect(dummyRecommendCheck.ok).toBe(false);
  });

  it("forces ADMIN_LTMNU districtCode filter in ListMosquesAdminUseCase", async () => {
    let capturedDistrict: string | undefined;
    const { adminLtmnu, superAdmin } = setup("DIAJUKAN");
    const scopedRepo: MosqueVerificationRepositoryPort = {
      async findMosqueStatuses() {
        return null;
      },
      async transitionVerificationAtomic() {
        return undefined;
      },
      async decidePublicationAtomic() {},
      async listMosquesAdmin(filters) {
        capturedDistrict = filters.districtCode;
        return [];
      },
      async listVersionHistories() {
        return [];
      },
      async listRegistrations() {
        return [];
      },
      async listRegistrationsPaginated() {
        return {
          items: [],
          total: 0,
          page: 1,
          pageSize: 10,
          totalPages: 1,
          stats: { total: 0, waiting: 0, active: 0, rejected: 0 },
        };
      },
      async decideRegistrationAccount() {
        return null;
      },
    };
    const listUseCase = new ListMosquesAdminUseCase(scopedRepo);

    const adminRes = await listUseCase.execute(adminLtmnu, { districtCode: "367101" });
    expect(adminRes.ok).toBe(true);
    expect(capturedDistrict).toBe("367106");

    const superRes = await listUseCase.execute(superAdmin, { districtCode: "367101" });
    expect(superRes.ok).toBe(true);
    expect(capturedDistrict).toBe("367101");
  });
});
