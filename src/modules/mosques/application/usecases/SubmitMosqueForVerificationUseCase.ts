import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import {
  NotificationCategory,
  UserRole,
  VerificationStatus,
} from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertMosqueOwnership,
  assertRole,
} from "@/security/Permissions";

export class SubmitMosqueForVerificationUseCase {
  constructor(
    private readonly mosqueRepo: MosqueRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
    private readonly workflowNotifier?: WorkflowNotificationPort,
  ) { }

  async execute(
    actor: AuthenticatedActor | null,
    mosqueId: string,
    meta: RequestMetadata,
  ): Promise<
    Result<{ readonly status: "DIAJUKAN"; readonly message: string }, DomainError>
  > {
    const roleCheck = assertRole(actor, [UserRole.PENGURUS_MASJID]);
    if (!roleCheck.ok) {
      return err(roleCheck.error);
    }

    const ownershipCheck = assertMosqueOwnership(roleCheck.value, mosqueId);
    if (!ownershipCheck.ok) {
      return err(ownershipCheck.error);
    }

    const mosque = await this.mosqueRepo.findById(mosqueId);
    if (!mosque) {
      return err(new NotFoundError("Data masjid tidak ditemukan."));
    }

    const canSubmit = mosque.canSubmitForVerification();
    if (!canSubmit.ok) {
      return err(canSubmit.error);
    }

    const fromStatus = mosque.verificationStatus;
    const submissionNotes = "Pengajuan verifikasi profil masjid oleh pengurus.";

    await this.mosqueRepo.submitForVerification({
      mosqueId: mosque.id,
      fromStatus,
      actorId: roleCheck.value.userId,
      notes: submissionNotes,
    });

    await this.auditLogger.log({
      action: "MOSQUE_VERIFICATION_SUBMITTED",
      entityType: "Mosque",
      entityId: mosque.id,
      userId: roleCheck.value.userId,
      mosqueId: mosque.id,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { fromStatus, toStatus: "DIAJUKAN" },
    });

    if (this.workflowNotifier) {
      const payload = {
        actor: {
          userId: roleCheck.value.userId,
          role: roleCheck.value.role,
        },
        category: NotificationCategory.VERIFICATION,
        mosqueId: mosque.id,
        referenceId: mosque.id,
        mosqueName: mosque.name,
        ltmnuCode: mosque.ltmnuCode,
        serviceLabel: "Verifikasi Masjid",
        verificationStatus: VerificationStatus.DIAJUKAN,
        submitterUserId: roleCheck.value.userId,
        notes: submissionNotes,
      };
      if (this.workflowNotifier.notifyPhase1Submission) {
        await this.workflowNotifier.notifyPhase1Submission(payload);
      } else {
        await this.workflowNotifier.notifySubmission(payload);
      }
    }

    return ok({
      status: "DIAJUKAN",
      message:
        "Profil masjid berhasil diajukan untuk pemeriksaan Admin LTMNU Kota Tangerang.",
    });
  }
}