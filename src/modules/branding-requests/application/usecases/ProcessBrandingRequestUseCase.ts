import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { BrandingRequestStatus, NotificationCategory, UserRole } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { BrandingRequestRepositoryPort } from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import type {
  BrandingRequestDTO,
  ProcessBrandingRequestInput,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { AuditLoggerPort } from "@/security/auditLogger";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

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
    const roleCheck = assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) return err(roleCheck.error);

    const existing = await this.repo.findById(input.requestId);
    if (!existing) {
      return err(new NotFoundError("Pengajuan QR/Plang tidak ditemukan."));
    }

    const updatedResult = existing.process(input.status, input.adminNotes ?? null, now);
    if (!updatedResult.ok) return err(updatedResult.error);

    const saved = await this.repo.update(updatedResult.value);

    await this.auditLogger.log({
      action: "BRANDING_REQUEST_PROCESSED",
      entityType: "BrandingRequest",
      entityId: saved.id,
      userId: roleCheck.value.userId,
      mosqueId: saved.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { status: saved.status },
    });

    if (this.workflowNotifier) {
      const brandingStatus =
        saved.status === "SELESAI"
          ? BrandingRequestStatus.SELESAI
          : saved.status === "DIPROSES"
            ? BrandingRequestStatus.DIPROSES
            : BrandingRequestStatus.DITOLAK;

      const payload = {
        actor: {
          userId: roleCheck.value.userId,
          role: roleCheck.value.role,
        },
        category: NotificationCategory.BRANDING,
        mosqueId: saved.mosqueId,
        mosqueName: saved.mosqueName,
        brandingStatus,
        targetRoles: [UserRole.PENGURUS_MASJID],
        targetUserIds: [saved.requestedById],
        notes: saved.adminNotes ?? undefined,
      };

      if (saved.status === "DITOLAK") {
        await this.workflowNotifier.notifyRejection(payload);
      } else {
        await this.workflowNotifier.notifyApproval(payload);
      }
    }

    return ok(saved);
  }
}
