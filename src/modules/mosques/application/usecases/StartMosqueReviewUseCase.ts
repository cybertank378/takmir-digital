import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { NotificationCategory, UserRole, VerificationStatus } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueVerificationRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { canStartReview } from "@/modules/mosques/domain/policies/VerificationStateMachine";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { hashIpAddress } from "@/security/auditLogger";
import { type AuthenticatedActor, assertDistrictScope, assertRole } from "@/security/Permissions";

export class StartMosqueReviewUseCase {
  constructor(
    private readonly repo: MosqueVerificationRepositoryPort,
    private readonly ipSalt = getAuditIpSalt(),
    private readonly workflowNotifier?: WorkflowNotificationPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    mosqueId: string,
    meta: RequestMetadata,
  ): Promise<Result<{ readonly status: "DALAM_PEMERIKSAAN" }, DomainError>> {
    const roleCheck = assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) return err(roleCheck.error);

    const mosque = await this.repo.findMosqueStatuses(mosqueId);
    if (!mosque) {
      return err(new NotFoundError("Data masjid tidak ditemukan."));
    }

    const districtCheck = assertDistrictScope(
      roleCheck.value,
      mosque.districtCode,
      "memulai pemeriksaan verifikasi masjid",
    );
    if (!districtCheck.ok) return err(districtCheck.error);

    const transition = canStartReview(mosque.verificationStatus);
    if (!transition.ok) return err(transition.error);

    const trimmedIp = meta.ipAddress?.trim() ?? "";
    await this.repo.transitionVerificationAtomic({
      mosqueId: mosque.id,
      fromStatus: mosque.verificationStatus,
      toStatus: transition.value,
      adminId: roleCheck.value.userId,
      superAdminId: null,
      notes: "Pemeriksaan berkas masjid dimulai oleh Admin LTMNU.",
      auditAction: "MOSQUE_REVIEW_STARTED",
      audit: {
        userId: roleCheck.value.userId,
        ipHash: trimmedIp ? hashIpAddress(trimmedIp, this.ipSalt) : null,
        userAgent: meta.userAgent,
      },
    });

    if (this.workflowNotifier) {
      await this.workflowNotifier.notifyApproval({
        actor: {
          userId: roleCheck.value.userId,
          role: roleCheck.value.role,
        },
        category: NotificationCategory.VERIFICATION,
        mosqueId: mosque.id,
        mosqueName: mosque.name,
        ltmnuCode: mosque.ltmnuCode ?? undefined,
        verificationStatus: VerificationStatus.DALAM_PEMERIKSAAN,
        notes: "Pemeriksaan berkas masjid dimulai oleh Admin LTMNU.",
      });
    }

    return ok({ status: "DALAM_PEMERIKSAAN" });
  }
}
