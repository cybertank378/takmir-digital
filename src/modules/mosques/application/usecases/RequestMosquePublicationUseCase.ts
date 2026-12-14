import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import {
  NotificationCategory,
  PublicationStatus,
  UserRole,
} from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import { canRequestPublication } from "@/modules/mosques/domain/policies/PublicationPolicy";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertMosqueOwnership,
  assertRole,
} from "@/security/Permissions";

export class RequestMosquePublicationUseCase {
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
    Result<
      { readonly publicationStatus: PublicationStatus; readonly message: string },
      DomainError
    >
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

    const policyCheck = canRequestPublication(
      mosque.verificationStatus,
      mosque.publicationStatus,
    );
    if (!policyCheck.ok) {
      return err(policyCheck.error);
    }

    await this.mosqueRepo.requestPublication({
      mosqueId: mosque.id,
      actorId: roleCheck.value.userId,
    });

    const publicationNotes =
      "Pengajuan izin publikasi profil masjid oleh pengurus.";

    await this.auditLogger.log({
      action: "MOSQUE_PUBLICATION_REQUESTED",
      entityType: "Mosque",
      entityId: mosque.id,
      userId: roleCheck.value.userId,
      mosqueId: mosque.id,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        fromStatus: mosque.publicationStatus,
        toStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
      },
    });

    if (this.workflowNotifier) {
      const payload = {
        actor: {
          userId: roleCheck.value.userId,
          role: roleCheck.value.role,
        },
        category: NotificationCategory.PUBLICATION,
        mosqueId: mosque.id,
        referenceId: mosque.id,
        mosqueName: mosque.name,
        ltmnuCode: mosque.ltmnuCode,
        serviceLabel: "Publikasi Masjid",
        publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
        submitterUserId: roleCheck.value.userId,
        targetRoles: [UserRole.SUPER_ADMIN],
        notes: publicationNotes,
      };
      if (this.workflowNotifier.notifyPhase1Submission) {
        await this.workflowNotifier.notifyPhase1Submission(payload);
      } else {
        await this.workflowNotifier.notifySubmission(payload);
      }
    }

    return ok({
      publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
      message:
        "Pengajuan izin publikasi berhasil dikirim ke antrean persetujuan Super Admin.",
    });
  }
}