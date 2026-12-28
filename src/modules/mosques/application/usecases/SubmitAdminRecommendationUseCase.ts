import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { NotificationCategory, UserRole, VerificationStatus } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueVerificationRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import {
  type AdminRecommendationDecision,
  canSubmitAdminRecommendation,
} from "@/modules/mosques/domain/policies/VerificationStateMachine";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { hashIpAddress } from "@/security/auditLogger";
import { type AuthenticatedActor, assertDistrictScope, assertRole } from "@/security/Permissions";

export class SubmitAdminRecommendationUseCase {
  constructor(
    private readonly repo: MosqueVerificationRepositoryPort,
    private readonly ipSalt = getAuditIpSalt(),
    private readonly workflowNotifier?: WorkflowNotificationPort,
  ) {}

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

    const districtCheck = assertDistrictScope(
      roleCheck.value,
      mosque.districtCode,
      "mengirim rekomendasi verifikasi masjid",
    );
    if (!districtCheck.ok) return err(districtCheck.error);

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
        const payload = {
          actor: {
            userId: roleCheck.value.userId,
            role: roleCheck.value.role,
          },
          category: NotificationCategory.VERIFICATION,
          mosqueId: mosque.id,
          referenceId: mosque.id,
          mosqueName: mosque.name,
          ltmnuCode: mosque.ltmnuCode ?? undefined,
          serviceLabel: "Verifikasi Masjid",
          verificationStatus: VerificationStatus.DIREKOMENDASIKAN,
          escalatedByAdminId: roleCheck.value.userId,
          targetRoles: [UserRole.SUPER_ADMIN],
          notes: trimmedNotes || undefined,
        };
        if (this.workflowNotifier.notifyPhase2Escalation) {
          await this.workflowNotifier.notifyPhase2Escalation(payload);
        } else {
          await this.workflowNotifier.notifySubmission(payload);
        }
      } else {
        await this.workflowNotifier.notifyRejection({
          actor: {
            userId: roleCheck.value.userId,
            role: roleCheck.value.role,
          },
          category: NotificationCategory.VERIFICATION,
          mosqueId: mosque.id,
          referenceId: mosque.id,
          mosqueName: mosque.name,
          ltmnuCode: mosque.ltmnuCode ?? undefined,
          serviceLabel: "Verifikasi Masjid",
          verificationStatus: VerificationStatus.PERLU_REVISI,
          notes: trimmedNotes || undefined,
        });
      }
    }

    return ok({ status: transition.value });
  }
}
