import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { APP_ROUTES } from "@/libs/Constants";
import {
  BrandingRequestStatus,
  NotificationCategory,
  PublicationStatus,
  UserRole,
} from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import { getBrandingRequestPackage } from "@/modules/branding-requests/domain/constants/brandingRequestCatalog";
import type { BrandingRequestRepositoryPort } from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import { authorizeBrandingProcessing } from "@/modules/branding-requests/domain/policies/BrandingRequestAuthorizationPolicy";
import type {
  BrandingRequestDTO,
  ProcessBrandingRequestInput,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { AuditLoggerPort } from "@/security/auditLogger";
import { type AuthenticatedActor, assertMosqueInAdminScope } from "@/security/Permissions";

export class ProcessBrandingRequestUseCase {
  constructor(
    private readonly repo: BrandingRequestRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
    private readonly workflowNotifier?: WorkflowNotificationPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: ProcessBrandingRequestInput,
    meta: RequestMetadata,
    now = new Date(),
  ): Promise<Result<BrandingRequestDTO, DomainError>> {
    const roleCheck = authorizeBrandingProcessing(actor);
    if (!roleCheck.ok) return err(roleCheck.error);

    const existing = await this.repo.findById(input.requestId);
    if (!existing) {
      return err(new NotFoundError("Pengajuan layanan publikasi/QR/plang tidak ditemukan."));
    }

    const districtCheck = assertMosqueInAdminScope(
      roleCheck.value,
      { districtCode: existing.mosqueDistrictCode },
      "memproses pengajuan layanan branding",
    );
    if (!districtCheck.ok) return err(districtCheck.error);

    const updatedResult = existing.process(input.status, input.adminNotes ?? null, now);
    if (!updatedResult.ok) return err(updatedResult.error);

    const saved = await this.repo.update(updatedResult.value);
    const pkg = getBrandingRequestPackage(saved.type);

    // Sinkronkan status publikasi dan cetak QR pada entitas Mosque
    if (this.repo.syncMosquePublicationAndQr) {
      if (saved.status === "SELESAI") {
        await this.repo.syncMosquePublicationAndQr({
          mosqueId: saved.mosqueId,
          ...(pkg.includesPublication ? { publicationStatus: PublicationStatus.DISETUJUI } : {}),
          ...(pkg.includesQrSticker ? { qrPrintedAt: now } : {}),
          targetTier: pkg.targetTier,
        });
      } else if (saved.status === "DITOLAK" && pkg.includesPublication) {
        const eligibility = this.repo.findMosqueEligibility
          ? await this.repo.findMosqueEligibility(saved.mosqueId)
          : null;
        const hasOtherActive = this.repo.hasOtherActiveRequest
          ? await this.repo.hasOtherActiveRequest(saved.mosqueId, saved.id)
          : false;

        if (
          eligibility &&
          eligibility.publicationStatus === PublicationStatus.MENUNGGU_PERSETUJUAN &&
          !hasOtherActive
        ) {
          await this.repo.syncMosquePublicationAndQr({
            mosqueId: saved.mosqueId,
            publicationStatus: PublicationStatus.DITOLAK,
          });
        }
      }
    }

    await this.auditLogger.log({
      action: "BRANDING_REQUEST_PROCESSED",
      entityType: "BrandingRequest",
      entityId: saved.id,
      userId: roleCheck.value.userId,
      mosqueId: saved.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        type: saved.type,
        packageLabel: pkg.shortLabel,
        status: saved.status,
      },
    });

    if (this.workflowNotifier) {
      const category =
        pkg.notificationCategory === "PUBLICATION"
          ? NotificationCategory.PUBLICATION
          : NotificationCategory.BRANDING;

      const brandingStatus =
        saved.status === "SELESAI"
          ? BrandingRequestStatus.SELESAI
          : saved.status === "DIPROSES"
            ? BrandingRequestStatus.DIPROSES
            : BrandingRequestStatus.DITOLAK;

      const publicationStatus =
        saved.status === "SELESAI"
          ? PublicationStatus.DISETUJUI
          : saved.status === "DITOLAK"
            ? PublicationStatus.DITOLAK
            : PublicationStatus.MENUNGGU_PERSETUJUAN;

      const payload = {
        actor: {
          userId: roleCheck.value.userId,
          role: roleCheck.value.role,
        },
        category,
        mosqueId: saved.mosqueId,
        referenceId: saved.id,
        mosqueName: saved.mosqueName,
        ltmnuCode: saved.mosqueLtmnuCode,
        serviceLabel: pkg.shortLabel,
        ...(category === NotificationCategory.PUBLICATION
          ? { publicationStatus }
          : { brandingStatus }),
        mosqueManagerUserId: saved.requestedById,
        escalatedByAdminId:
          roleCheck.value.role === UserRole.ADMIN_LTMNU ? roleCheck.value.userId : undefined,
        adminActionUrl: pkg.adminActionUrl,
        superAdminActionUrl: pkg.superAdminActionUrl,
        mosqueActionUrl: APP_ROUTES.DASHBOARD_FACILITIES,
        targetRoles: [UserRole.PENGURUS_MASJID],
        targetUserIds: [saved.requestedById],
        notes: saved.adminNotes ?? undefined,
      };

      if (
        saved.status === "DIPROSES" &&
        roleCheck.value.role === UserRole.ADMIN_LTMNU &&
        this.workflowNotifier.notifyPhase2Escalation
      ) {
        await this.workflowNotifier.notifyPhase2Escalation({
          ...payload,
          notifyMosqueWaiting: true,
        });
      } else if (this.workflowNotifier.notifyPhase3Decision) {
        await this.workflowNotifier.notifyPhase3Decision(payload);
      } else if (saved.status === "DITOLAK") {
        await this.workflowNotifier.notifyRejection(payload);
      } else {
        await this.workflowNotifier.notifyApproval(payload);
      }
    }

    return ok(saved);
  }
}
