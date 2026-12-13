import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import {
  NotificationCategory,
  UserRole,
  VerificationStatus,
} from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueVerificationRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import {
  type AdminRecommendationDecision,
  canSubmitAdminRecommendation,
} from "@/modules/mosques/domain/policies/VerificationStateMachine";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { hashIpAddress } from "@/security/auditLogger";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

export class SubmitAdminRecommendationUseCase {
  constructor(
    private readonly repo: MosqueVerificationRepositoryPort,
    private readonly ipSalt = getAuditIpSalt(),
    private readonly workflowNotifier?: WorkflowNotificationPort,
  ) { }

  async execute(
    actor: AuthenticatedActor | null,
    input: {
      readonly mosqueId: string;
      readonly decision: AdminRecommendationDecision;
      readonly notes: string;
    },
    meta: RequestMetadata,
  ): Promise<Result<{ readonly status: AdminRecommendationDecision }, DomainError>> {
    const roleCheck = assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) return err(roleCheck.error);

    const mosque = await this.repo.findMosqueStatuses(input.mosqueId);
    if (!mosque) {
      return err(new NotFoundError("Data masjid tidak ditemukan."));
    }

    const transition = canSubmitAdminRecommendation(
      mosque.verificationStatus,
      input.decision,
      input.notes,
    );
    if (!transition.ok) return err(transition.error);

    const trimmedNotes = input.notes.trim();
    const trimmedIp = meta.ipAddress?.trim() ?? "";

    await this.repo.transitionVerificationAtomic({
      mosqueId: mosque.id,
      fromStatus: mosque.verificationStatus,
      toStatus: transition.value,
      adminId: roleCheck.value.userId,
      superAdminId: null,
      notes: trimmedNotes,
      auditAction: `MOSQUE_ADMIN_${transition.value}`,
      audit: {
        userId: roleCheck.value.userId,
        ipHash: trimmedIp ? hashIpAddress(trimmedIp, this.ipSalt) : null,
        userAgent: meta.userAgent,
      },
    });

    if (this.workflowNotifier) {
      if (transition.value === "DIREKOMENDASIKAN") {
        await this.workflowNotifier.notifySubmission({
          actor: {
            userId: roleCheck.value.userId,
            role: roleCheck.value.role,
          },
          category: NotificationCategory.VERIFICATION,
          mosqueId: mosque.id,
          mosqueName: mosque.name,
          ltmnuCode: mosque.ltmnuCode,
          verificationStatus: VerificationStatus.DIREKOMENDASIKAN,
          targetRoles: [UserRole.SUPER_ADMIN],
          notes: trimmedNotes || undefined,
        });
      } else {
        await this.workflowNotifier.notifyRejection({
          actor: {
            userId: roleCheck.value.userId,
            role: roleCheck.value.role,
          },
          category: NotificationCategory.VERIFICATION,
          mosqueId: mosque.id,
          mosqueName: mosque.name,
          ltmnuCode: mosque.ltmnuCode,
          verificationStatus: VerificationStatus.PERLU_REVISI,
          notes: trimmedNotes || undefined,
        });
      }
    }

    return ok({ status: transition.value });
  }
}