import { err, ok, type Result } from "@/core/base/Result";
import { ConflictError, type DomainError } from "@/core/errors/DomainError";
import { BrandingRequestStatus, NotificationCategory } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { BrandingRequestRepositoryPort } from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import type {
  BrandingRequestDTO,
  SubmitBrandingRequestInput,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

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
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const ownershipCheck = assertMosqueOwnership(authCheck.value, input.mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    const existingActive = await this.repo.findActiveByMosqueAndType(input.mosqueId, input.type);
    if (existingActive?.isActiveRequest()) {
      return err(
        new ConflictError(
          `Pengajuan ${input.type} masih dalam status ${existingActive.status}. Tunggu hingga selesai diproses.`,
        ),
      );
    }

    const created = await this.repo.create({
      mosqueId: input.mosqueId,
      requestedById: authCheck.value.userId,
      type: input.type,
      notes: input.notes?.trim() || null,
    });

    await this.auditLogger.log({
      action: "BRANDING_REQUEST_SUBMITTED",
      entityType: "BrandingRequest",
      entityId: created.id,
      userId: authCheck.value.userId,
      mosqueId: input.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { type: created.type },
    });

    if (this.workflowNotifier) {
      const requestLabel =
        created.type === "QR_CODE_LTMNU" ? "QR Code LTMNU" : "Plang / Papanisasi Masjid";
      await this.workflowNotifier.notifySubmission({
        actor: {
          userId: authCheck.value.userId,
          role: authCheck.value.role,
        },
        category: NotificationCategory.BRANDING,
        mosqueId: created.mosqueId,
        mosqueName: created.mosqueName,
        brandingStatus: BrandingRequestStatus.DIAJUKAN,
        notes: created.notes
          ? `Pengajuan ${requestLabel}: ${created.notes}`
          : `Pengajuan ${requestLabel} oleh pengurus masjid.`,
      });
    }

    return ok(created);
  }
}
