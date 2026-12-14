import { err, ok, type Result } from "@/core/base/Result";
import { ConflictError, type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { APP_ROUTES } from "@/libs/Constants";
import {
  BrandingRequestStatus,
  NotificationCategory,
  PublicationStatus,
  VerificationStatus,
} from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import { getBrandingRequestPackage } from "@/modules/branding-requests/domain/constants/brandingRequestCatalog";
import type { BrandingRequestRepositoryPort } from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import { authorizeBrandingSubmission } from "@/modules/branding-requests/domain/policies/BrandingRequestAuthorizationPolicy";
import type {
  BrandingRequestDTO,
  SubmitBrandingRequestInput,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

export class SubmitBrandingRequestUseCase {
  constructor(
    private readonly repo: BrandingRequestRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
    private readonly workflowNotifier?: WorkflowNotificationPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: SubmitBrandingRequestInput,
    meta: RequestMetadata,
  ): Promise<Result<BrandingRequestDTO, DomainError>> {
    const authCheck = authorizeBrandingSubmission(actor, input.mosqueId);
    if (!authCheck.ok) return err(authCheck.error);

    const pkg = getBrandingRequestPackage(input.type);

    let eligibility: Awaited<
      ReturnType<NonNullable<BrandingRequestRepositoryPort["findMosqueEligibility"]>>
    > = null;

    if (this.repo.findMosqueEligibility) {
      eligibility = await this.repo.findMosqueEligibility(input.mosqueId);
      if (!eligibility) {
        return err(new NotFoundError("Data masjid tidak ditemukan."));
      }

      if (eligibility.verificationStatus !== VerificationStatus.TERVERIFIKASI) {
        return err(
          new ValidationError(
            `Pengajuan ${pkg.shortLabel} hanya dapat dilakukan setelah data masjid berstatus TERVERIFIKASI (status saat ini: ${eligibility.verificationStatus}).`,
          ),
        );
      }

      if (
        input.type === "PUBLIKASI_PORTAL" &&
        eligibility.publicationStatus === PublicationStatus.DISETUJUI
      ) {
        return err(
          new ConflictError(
            "Masjid ini sudah dipublikasikan di Portal Publik. Pilih opsi Stiker QR-LTMNU atau Papanisasi jika ingin mengajukan fasilitas tambahan.",
          ),
        );
      }
    }

    const existingActive = await this.repo.findActiveByMosqueAndType(input.mosqueId, input.type);
    if (existingActive?.isActiveRequest()) {
      return err(
        new ConflictError(
          `Pengajuan "${pkg.shortLabel}" masih dalam status ${existingActive.status}. Tunggu hingga selesai diproses.`,
        ),
      );
    }

    const created = await this.repo.create({
      mosqueId: input.mosqueId,
      requestedById: authCheck.value.userId,
      type: input.type,
    });

    // Sinkronkan status publikasi masjid menjadi MENUNGGU_PERSETUJUAN jika belum disetujui
    if (
      pkg.includesPublication &&
      this.repo.syncMosquePublicationAndQr &&
      eligibility &&
      (eligibility.publicationStatus === PublicationStatus.BELUM_DIAJUKAN ||
        eligibility.publicationStatus === PublicationStatus.DITOLAK)
    ) {
      await this.repo.syncMosquePublicationAndQr({
        mosqueId: created.mosqueId,
        publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
      });
    }

    await this.auditLogger.log({
      action: "BRANDING_REQUEST_SUBMITTED",
      entityType: "BrandingRequest",
      entityId: created.id,
      userId: authCheck.value.userId,
      mosqueId: input.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        type: created.type,
        packageLabel: pkg.shortLabel,
        includesPublication: pkg.includesPublication,
        includesQrSticker: pkg.includesQrSticker,
        includesPapanisasi: pkg.includesPapanisasi,
      },
    });

    if (this.workflowNotifier) {
      const category =
        pkg.notificationCategory === "PUBLICATION"
          ? NotificationCategory.PUBLICATION
          : NotificationCategory.BRANDING;

      const payload = {
        actor: {
          userId: authCheck.value.userId,
          role: authCheck.value.role,
        },
        category,
        mosqueId: created.mosqueId,
        referenceId: created.id,
        mosqueName: created.mosqueName,
        ltmnuCode: created.mosqueLtmnuCode ?? eligibility?.ltmnuCode,
        serviceLabel: pkg.shortLabel,
        ...(category === NotificationCategory.PUBLICATION
          ? { publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN }
          : { brandingStatus: BrandingRequestStatus.DIAJUKAN }),
        submitterUserId: authCheck.value.userId,
        adminActionUrl: pkg.adminActionUrl,
        superAdminActionUrl: pkg.superAdminActionUrl,
        mosqueActionUrl: APP_ROUTES.DASHBOARD_FACILITIES,
        notes: `Permohonan ${pkg.shortLabel} oleh pengurus masjid.`,
      };

      if (this.workflowNotifier.notifyPhase1Submission) {
        await this.workflowNotifier.notifyPhase1Submission(payload);
      } else {
        await this.workflowNotifier.notifySubmission(payload);
      }
    }

    return ok(created);
  }
}
