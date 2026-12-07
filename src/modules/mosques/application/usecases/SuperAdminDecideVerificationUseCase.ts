import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueVerificationRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import {
  canSuperAdminDecideVerification,
  type SuperAdminVerificationDecision,
} from "@/modules/mosques/domain/policies/VerificationStateMachine";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { hashIpAddress } from "@/security/auditLogger";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

/**
 * Segregation of Duties (ISO 27001 / security.md Section 2.3):
 * ONLY SUPER_ADMIN may issue the final verification decision.
 */
export class SuperAdminDecideVerificationUseCase {
  constructor(
    private readonly repo: MosqueVerificationRepositoryPort,
    private readonly ipSalt = getAuditIpSalt(),
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: {
      readonly mosqueId: string;
      readonly decision: SuperAdminVerificationDecision;
      readonly notes: string;
    },
    meta: RequestMetadata,
  ): Promise<Result<{ readonly status: SuperAdminVerificationDecision }, DomainError>> {
    const roleCheck = assertRole(actor, [UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) return err(roleCheck.error);

    const mosque = await this.repo.findMosqueStatuses(input.mosqueId);
    if (!mosque) {
      return err(new NotFoundError("Data masjid tidak ditemukan."));
    }

    const transition = canSuperAdminDecideVerification(
      mosque.verificationStatus,
      input.decision,
      input.notes,
    );
    if (!transition.ok) return err(transition.error);

    const trimmedIp = meta.ipAddress?.trim() ?? "";
    const finalNotes = input.notes.trim() || "Disetujui oleh Super Admin LTMNU Kota Tangerang.";

    await this.repo.transitionVerificationAtomic({
      mosqueId: mosque.id,
      fromStatus: mosque.verificationStatus,
      toStatus: transition.value,
      adminId: null,
      superAdminId: roleCheck.value.userId,
      notes: finalNotes,
      auditAction: `MOSQUE_SUPERADMIN_${transition.value}`,
      audit: {
        userId: roleCheck.value.userId,
        ipHash: trimmedIp ? hashIpAddress(trimmedIp, this.ipSalt) : null,
        userAgent: meta.userAgent,
      },
    });

    return ok({ status: transition.value });
  }
}
