import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { AccountStatus, NotificationCategory, UserRole } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueVerificationRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { hashIpAddress } from "@/security/auditLogger";
import { type AuthenticatedActor, assertDistrictScope, assertRole } from "@/security/Permissions";

export class DecideRegistrationAccountUseCase {
  constructor(
    private readonly repo: MosqueVerificationRepositoryPort,
    private readonly ipSalt = getAuditIpSalt(),
    private readonly workflowNotifier?: WorkflowNotificationPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: {
      readonly userId: string;
      readonly decision: "AKTIF" | "DITOLAK";
      readonly notes: string;
    },
    meta: RequestMetadata,
  ): Promise<Result<{ readonly id: string; readonly status: string }, DomainError>> {
    const roleCheck = assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) return err(roleCheck.error);

    const trimmedNotes = input.notes.trim();
    if (input.decision === "DITOLAK" && !trimmedNotes) {
      return err(
        new ValidationError("Alasan penolakan pendaftaran wajib diisi.", {
          notes: ["Alasan penolakan wajib diisi"],
        }),
      );
    }

    if (roleCheck.value.role === UserRole.ADMIN_LTMNU && this.repo.findRegistrationDistrictCode) {
      const targetDistrictCode = await this.repo.findRegistrationDistrictCode(input.userId);
      if (targetDistrictCode === undefined) {
        return err(new NotFoundError("Akun pendaftaran tidak ditemukan."));
      }
      const districtCheck = assertDistrictScope(
        roleCheck.value,
        targetDistrictCode,
        "memproses persetujuan pendaftaran akun pengurus",
      );
      if (!districtCheck.ok) return err(districtCheck.error);
    }

    const trimmedIp = meta.ipAddress?.trim() ?? "";
    const updated = await this.repo.decideRegistrationAccount({
      userId: input.userId,
      decision: input.decision,
      notes: trimmedNotes,
      audit: {
        userId: roleCheck.value.userId,
        ipHash: trimmedIp ? hashIpAddress(trimmedIp, this.ipSalt) : null,
        userAgent: meta.userAgent,
      },
    });

    if (!updated) {
      return err(new NotFoundError("Akun pendaftaran tidak ditemukan."));
    }

    if (this.workflowNotifier) {
      const accountStatus =
        input.decision === "AKTIF" ? AccountStatus.AKTIF : AccountStatus.DITOLAK;

      const notificationPayload = {
        actor: {
          userId: roleCheck.value.userId,
          role: roleCheck.value.role,
        },
        category: NotificationCategory.ACCOUNT,
        mosqueId: updated.mosqueId ?? undefined,
        mosqueName: updated.mosqueName,
        ltmnuCode: updated.ltmnuCode ?? undefined,
        accountStatus,
        targetUserIds: [updated.id],
        notes: trimmedNotes || undefined,
      };

      if (input.decision === "AKTIF") {
        await this.workflowNotifier.notifyApproval(notificationPayload);
      } else {
        await this.workflowNotifier.notifyRejection(notificationPayload);
      }
    }

    return ok(updated);
  }
}
