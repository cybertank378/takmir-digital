import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { PublicationStatus, UserRole } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import { canRequestPublication } from "@/modules/mosques/domain/policies/PublicationPolicy";
import type { AuditLoggerPort } from "@/security/auditLogger";
import { type AuthenticatedActor, assertMosqueOwnership, assertRole } from "@/security/Permissions";

export class RequestMosquePublicationUseCase {
  constructor(
    private readonly mosqueRepo: MosqueRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    mosqueId: string,
    meta: RequestMetadata,
  ): Promise<
    Result<{ readonly publicationStatus: PublicationStatus; readonly message: string }, DomainError>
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

    const policyCheck = canRequestPublication(mosque.verificationStatus, mosque.publicationStatus);
    if (!policyCheck.ok) {
      return err(policyCheck.error);
    }

    await this.mosqueRepo.requestPublication({
      mosqueId: mosque.id,
      actorId: roleCheck.value.userId,
    });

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

    return ok({
      publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
      message: "Pengajuan izin publikasi berhasil dikirim ke antrean persetujuan Super Admin.",
    });
  }
}
