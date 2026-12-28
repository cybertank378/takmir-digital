import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import { NotificationCategory, PapanisasiStatus, UserRole } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { ReviewPapanisasiRequestDTO } from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type { PapanisasiResponseDTO } from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import { PapanisasiEntity } from "@/modules/papanisasi/domain/entities/PapanisasiEntity";
import type { PapanisasiRepositoryPort } from "@/modules/papanisasi/domain/interfaces/PapanisasiInterfaces";
import { mapPapanisasiToDTO } from "@/modules/papanisasi/domain/mappers/PapanisasiMapper";
import { assertCanApprovePapanisasi } from "@/modules/papanisasi/domain/policies/PapanisasiAuthorizationPolicy";
import type { PapanisasiActor } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";
import type { AuditLoggerPort } from "@/security/auditLogger";
import { assertMosqueInAdminScope } from "@/security/Permissions";

export class ReviewPapanisasiUseCase {
  constructor(
    private readonly repository: PapanisasiRepositoryPort,
    private readonly auditLogger?: AuditLoggerPort,
    private readonly workflowNotifier?: WorkflowNotificationPort,
  ) {}

  async execute(
    actor: PapanisasiActor,
    dto: ReviewPapanisasiRequestDTO,
    meta: RequestMetadata = { ipAddress: null, userAgent: null },
  ): Promise<Result<PapanisasiResponseDTO, DomainError>> {
    const authResult = assertCanApprovePapanisasi(actor);
    if (!authResult.ok) return authResult;

    const existing = await this.repository.findById(dto.papanisasiRequestId);
    if (!existing) {
      return err(new DomainError("NOT_FOUND", "Data pengajuan papanisasi tidak ditemukan.", 404));
    }

    const districtCheck = assertMosqueInAdminScope(
      actor,
      {
        districtCode: existing.mosqueDistrictCode,
      },
      "meninjau pengajuan papanisasi",
    );
    if (!districtCheck.ok) return districtCheck;

    const transitionResult = PapanisasiEntity.validateReviewTransition(
      existing.status,
      dto.decision,
      dto.reviewNotes,
    );
    if (!transitionResult.ok) return transitionResult;

    const trimmedNotes = dto.reviewNotes?.trim() || null;

    const updated = await this.repository.review({
      id: existing.id,
      decision: dto.decision,
      reviewedById: actor.userId,
      reviewedAt: new Date(),
      reviewNotes: trimmedNotes,
    });

    if (this.auditLogger) {
      await this.auditLogger.log({
        action: `PAPANISASI_REQUEST_${dto.decision}`,
        entityType: "PapanisasiRequest",
        entityId: updated.id,
        userId: actor.userId,
        mosqueId: updated.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: {
          previousStatus: existing.status,
          newStatus: updated.status,
          notes: trimmedNotes,
        },
      });
    }

    if (this.workflowNotifier) {
      const papanisasiStatus =
        dto.decision === "DISETUJUI"
          ? PapanisasiStatus.DISETUJUI
          : dto.decision === "PERLU_REVISI"
            ? PapanisasiStatus.PERLU_REVISI
            : PapanisasiStatus.DITOLAK;

      const payload = {
        actor: {
          userId: actor.userId,
          role: actor.role,
        },
        category: NotificationCategory.BRANDING,
        mosqueId: updated.mosqueId,
        referenceId: updated.id,
        mosqueName: updated.mosqueName,
        ltmnuCode: updated.mosqueLtmnuCode,
        serviceLabel: "Papanisasi / Plang Masjid",
        papanisasiStatus,
        escalatedByAdminId: updated.submittedById,
        actionUrl: "/dashboard/papanisasi",
        adminActionUrl: "/dashboard/papanisasi",
        mosqueActionUrl: "/dashboard/facilities",
        targetRoles: [UserRole.PENGURUS_MASJID],
        targetUserIds: [updated.submittedById],
        notes: trimmedNotes ?? undefined,
      };

      if (this.workflowNotifier.notifyPhase3Decision) {
        await this.workflowNotifier.notifyPhase3Decision(payload);
      } else if (dto.decision === "DISETUJUI") {
        await this.workflowNotifier.notifyApproval(payload);
      } else {
        await this.workflowNotifier.notifyRejection(payload);
      }
    }

    return ok(mapPapanisasiToDTO(updated));
  }
}
