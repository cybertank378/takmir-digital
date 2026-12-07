import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { BrandingRequestRepositoryPort } from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import type {
  BrandingRequestDTO,
  ProcessBrandingRequestInput,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import type { AuditLoggerPort } from "@/security/auditLogger";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

export class ProcessBrandingRequestUseCase {
  constructor(
    private readonly repo: BrandingRequestRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: ProcessBrandingRequestInput,
    meta: RequestMetadata,
    now = new Date(),
  ): Promise<Result<BrandingRequestDTO, DomainError>> {
    const roleCheck = assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) return err(roleCheck.error);

    const existing = await this.repo.findById(input.requestId);
    if (!existing) {
      return err(new NotFoundError("Pengajuan QR/Plang tidak ditemukan."));
    }

    const updatedResult = existing.process(input.status, input.adminNotes ?? null, now);
    if (!updatedResult.ok) return err(updatedResult.error);

    const saved = await this.repo.update(updatedResult.value);

    await this.auditLogger.log({
      action: "BRANDING_REQUEST_PROCESSED",
      entityType: "BrandingRequest",
      entityId: saved.id,
      userId: roleCheck.value.userId,
      mosqueId: saved.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { status: saved.status },
    });

    return ok(saved);
  }
}
