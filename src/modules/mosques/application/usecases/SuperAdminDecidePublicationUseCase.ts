import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueVerificationRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import {
  canDecidePublication,
  type PublicationDecision,
} from "@/modules/mosques/domain/policies/PublicationPolicy";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { hashIpAddress } from "@/security/auditLogger";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

/**
 * Segregation of Duties (ISO 27001 / security.md Section 2.3):
 * ONLY SUPER_ADMIN may approve or reject public portal publication.
 */
export class SuperAdminDecidePublicationUseCase {
  constructor(
    private readonly repo: MosqueVerificationRepositoryPort,
    private readonly ipSalt = getAuditIpSalt(),
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: {
      readonly mosqueId: string;
      readonly decision: PublicationDecision;
      readonly notes: string;
    },
    meta: RequestMetadata,
  ): Promise<Result<{ readonly publicationStatus: PublicationDecision }, DomainError>> {
    const roleCheck = assertRole(actor, [UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) return err(roleCheck.error);

    const mosque = await this.repo.findMosqueStatuses(input.mosqueId);
    if (!mosque) {
      return err(new NotFoundError("Data masjid tidak ditemukan."));
    }

    const policyCheck = canDecidePublication(
      mosque.verificationStatus,
      input.decision,
      input.notes,
    );
    if (!policyCheck.ok) return err(policyCheck.error);

    const trimmedIp = meta.ipAddress?.trim() ?? "";
    await this.repo.decidePublicationAtomic({
      mosqueId: mosque.id,
      decision: policyCheck.value,
      notes: input.notes.trim(),
      audit: {
        userId: roleCheck.value.userId,
        ipHash: trimmedIp ? hashIpAddress(trimmedIp, this.ipSalt) : null,
        userAgent: meta.userAgent,
      },
    });

    return ok({ publicationStatus: policyCheck.value });
  }
}
