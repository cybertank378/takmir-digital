import { err, ok, type Result } from "@/core/base/Result";
import { ConflictError, type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { MosqueRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueRepositoryPort";
import type {
  MosqueProfileDTO,
  SaveMosqueStepInput,
} from "@/modules/mosques/domain/types/MosqueTypes";
import { Coordinates } from "@/modules/mosques/domain/value-objects/Coordinates";
import type { AuditLoggerPort } from "@/security/auditLogger";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class SaveMosqueProfileStepUseCase {
  constructor(
    private readonly mosqueRepo: MosqueRepositoryPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    mosqueId: string,
    input: SaveMosqueStepInput,
    meta: RequestMetadata,
  ): Promise<Result<MosqueProfileDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, mosqueId);
    if (!ownershipCheck.ok) {
      await this.auditLogger.log({
        action: "MOSQUE_PROFILE_UPDATE_FORBIDDEN",
        entityType: "Mosque",
        entityId: mosqueId,
        userId: authCheck.value.userId,
        mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
      return err(ownershipCheck.error);
    }

    if (
      input.step === 1 &&
      input.latitude !== null &&
      input.latitude !== undefined &&
      input.longitude !== null &&
      input.longitude !== undefined
    ) {
      const coordCheck = Coordinates.create(input.latitude, input.longitude);
      if (!coordCheck.ok) {
        return err(coordCheck.error);
      }
    }

    const current = await this.mosqueRepo.findById(mosqueId);
    if (!current) {
      return err(new NotFoundError("Data masjid tidak ditemukan."));
    }

    const lockedStatuses = new Set<string>(["DIAJUKAN", "DALAM_PEMERIKSAAN", "DIREKOMENDASIKAN"]);
    if (
      authCheck.value.role === UserRole.PENGURUS_MASJID &&
      lockedStatuses.has(current.verificationStatus)
    ) {
      return err(
        new ConflictError(
          "Data masjid sedang dalam proses verifikasi LTMNU dan tidak dapat diubah hingga proses selesai atau dikembalikan untuk revisi.",
        ),
      );
    }

    const oldData = current.toSnapshot();
    const reason =
      current.verificationStatus === "TERVERIFIKASI"
        ? `Revisi Profil Tahap ${input.step} (pasca-verifikasi)`
        : `Pembaruan Profil Tahap ${input.step}`;
    const updated =
      input.step === 1
        ? current.applyStep1(input)
        : input.step === 2
          ? current.applyStep2(input)
          : input.step === 3
            ? current.applyStep3(input)
            : current.applyStep5(input);

    const saved = await this.mosqueRepo.saveProfileWithVersionHistory({
      mosque: updated,
      changedById: authCheck.value.userId,
      reason,
      oldData,
      newData: updated.toSnapshot(),
    });

    await this.auditLogger.log({
      action: `MOSQUE_PROFILE_SAVE_STEP_${input.step}`,
      entityType: "Mosque",
      entityId: saved.id,
      userId: authCheck.value.userId,
      mosqueId: saved.id,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { version: saved.version },
    });

    return ok(saved.toProfileDTO());
  }
}
