import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import { NotificationCategory, PapanisasiStatus, UserRole } from "@/libs/enums";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type {
  SubmitPapanisasiRequestDTO,
  UploadedPapanisasiPhotoDTO,
} from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type { PapanisasiResponseDTO } from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import {
  PAPANISASI_RULES,
  PapanisasiEntity,
} from "@/modules/papanisasi/domain/entities/PapanisasiEntity";
import type { PapanisasiRepositoryPort } from "@/modules/papanisasi/domain/interfaces/PapanisasiInterfaces";
import { mapPapanisasiToDTO } from "@/modules/papanisasi/domain/mappers/PapanisasiMapper";
import { assertCanCreatePapanisasi } from "@/modules/papanisasi/domain/policies/PapanisasiAuthorizationPolicy";
import type { PapanisasiActor } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";
import type { AuditLoggerPort } from "@/security/auditLogger";
import { assertMosqueInAdminScope } from "@/security/Permissions";

const MIME_TO_EXT: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

interface ValidatedPhotoUpload {
  readonly file: UploadedPapanisasiPhotoDTO;
  readonly ext: string;
  readonly sortOrder: number;
}

export class CreatePapanisasiUseCase {
  constructor(
    private readonly repository: PapanisasiRepositoryPort,
    private readonly fileStorage: FileStorageInterface,
    private readonly auditLogger?: AuditLoggerPort,
    private readonly workflowNotifier?: WorkflowNotificationPort,
  ) {}

  async execute(
    actor: PapanisasiActor,
    dto: SubmitPapanisasiRequestDTO,
    meta: RequestMetadata = { ipAddress: null, userAgent: null },
  ): Promise<Result<PapanisasiResponseDTO, DomainError>> {
    const authResult = assertCanCreatePapanisasi(actor);
    if (!authResult.ok) return authResult;

    const entityResult = PapanisasiEntity.createNew({
      mosqueId: dto.mosqueId,
      submittedById: actor.userId,
      positionDescription: dto.positionDescription,
      photoCount: dto.files.length,
    });
    if (!entityResult.ok) return entityResult;

    const validatedFiles: ValidatedPhotoUpload[] = [];
    for (const [sortOrder, file] of dto.files.entries()) {
      const ext = MIME_TO_EXT[file.mimeType];
      if (!ext) {
        return err(
          new DomainError(
            "VALIDATION_ERROR",
            `Format file "${file.fileName}" tidak didukung. Gunakan JPG, PNG, atau WEBP.`,
            400,
          ),
        );
      }
      if (file.sizeBytes <= 0 || file.sizeBytes > PAPANISASI_RULES.MAX_FILE_SIZE_BYTES) {
        return err(
          new DomainError(
            "VALIDATION_ERROR",
            `Ukuran file "${file.fileName}" harus antara 1 byte hingga 5 MB.`,
            400,
          ),
        );
      }
      validatedFiles.push({ file, ext, sortOrder });
    }

    const mosque = await this.repository.findMosqueEligibility(dto.mosqueId);
    if (!mosque) {
      return err(new DomainError("NOT_FOUND", "Data masjid tidak ditemukan.", 404));
    }

    const districtCheck = assertMosqueInAdminScope(
      actor,
      { districtCode: mosque.districtCode },
      "mengajukan papanisasi",
    );
    if (!districtCheck.ok) return districtCheck;

    if (mosque.verificationStatus !== "TERVERIFIKASI") {
      return err(
        new DomainError(
          "BAD_REQUEST",
          "Hanya masjid yang sudah TERVERIFIKASI yang dapat diajukan papanisasinya.",
          400,
        ),
      );
    }

    const hasActive = await this.repository.hasActiveRequestForMosque(dto.mosqueId);
    if (hasActive) {
      return err(
        new DomainError(
          "CONFLICT",
          "Masjid ini sudah memiliki pengajuan papanisasi yang sedang diproses atau sudah disetujui.",
          409,
        ),
      );
    }

    const uploadedPhotos: {
      storageKey: string;
      fileName: string;
      mimeType: string;
      sizeBytes: number;
      sortOrder: number;
    }[] = [];

    try {
      for (const { file, ext, sortOrder } of validatedFiles) {
        const stored = await this.fileStorage.save(file.buffer, ext, {
          contentType: file.mimeType,
          folder: `papanisasi-photos/${dto.mosqueId}`,
        });

        uploadedPhotos.push({
          storageKey: stored.storageKey,
          fileName: file.fileName,
          mimeType: file.mimeType,
          sizeBytes: stored.sizeBytes,
          sortOrder,
        });
      }

      const entity = entityResult.value;
      const created = await this.repository.createWithPhotos({
        mosqueId: entity.mosqueId,
        submittedById: entity.submittedById,
        positionDescription: entity.positionDescription,
        status: entity.status,
        submittedAt: entity.submittedAt,
        photos: uploadedPhotos,
      });

      if (this.auditLogger) {
        await this.auditLogger.log({
          action: "PAPANISASI_REQUEST_SUBMITTED",
          entityType: "PapanisasiRequest",
          entityId: created.id,
          userId: actor.userId,
          mosqueId: created.mosqueId,
          ipAddress: meta.ipAddress,
          userAgent: meta.userAgent,
          metadata: {
            mosqueName: created.mosqueName,
            ltmnuCode: created.mosqueLtmnuCode,
            photoCount: created.photos.length,
          },
        });
      }

      if (this.workflowNotifier) {
        const submitterLabel = created.submittedByName || actor.name || "Admin LTMNU";
        const mosqueWaitingMessage = `Dokumen & foto posisi plang telah diambil oleh ${submitterLabel} dan diajukan ke Super Admin. Mohon menunggu proses persetujuan sesuai antrean; keputusan akan diinformasikan otomatis melalui WhatsApp & notifikasi aplikasi.`;

        if (this.workflowNotifier.notifyPhase2Escalation) {
          await this.workflowNotifier.notifyPhase2Escalation({
            actor: {
              userId: actor.userId,
              role: actor.role,
            },
            category: NotificationCategory.BRANDING,
            mosqueId: created.mosqueId,
            referenceId: created.id,
            mosqueName: created.mosqueName,
            ltmnuCode: created.mosqueLtmnuCode,
            serviceLabel: "Papanisasi / Plang Masjid",
            papanisasiStatus: PapanisasiStatus.MENUNGGU_PERSETUJUAN,
            escalatedByAdminId: actor.userId,
            superAdminActionUrl: "/dashboard/papanisasi",
            adminActionUrl: "/dashboard/papanisasi",
            mosqueActionUrl: "/dashboard/facilities",
            notifyMosqueWaiting: true,
            mosqueWaitingMessage,
            notes: `Pengajuan papanisasi oleh ${submitterLabel}. Posisi plang: ${created.positionDescription}`,
          });
        } else {
          // Fallback untuk unit test mock yang hanya mengimplementasikan 3 method legacy
          await this.workflowNotifier.notifySubmission({
            actor: {
              userId: actor.userId,
              role: actor.role,
            },
            category: NotificationCategory.BRANDING,
            mosqueId: created.mosqueId,
            referenceId: created.id,
            mosqueName: created.mosqueName,
            ltmnuCode: created.mosqueLtmnuCode,
            papanisasiStatus: PapanisasiStatus.MENUNGGU_PERSETUJUAN,
            actionUrl: "/dashboard/papanisasi",
            targetRoles: [UserRole.SUPER_ADMIN],
            notes: `Pengajuan papanisasi oleh ${submitterLabel}. Posisi plang: ${created.positionDescription}`,
          });

          await this.workflowNotifier.notifySubmission({
            actor: {
              userId: actor.userId,
              role: actor.role,
            },
            category: NotificationCategory.BRANDING,
            mosqueId: created.mosqueId,
            referenceId: created.id,
            mosqueName: created.mosqueName,
            ltmnuCode: created.mosqueLtmnuCode,
            papanisasiStatus: PapanisasiStatus.MENUNGGU_PERSETUJUAN,
            actionUrl: "/dashboard/facilities",
            targetRoles: [UserRole.PENGURUS_MASJID],
            notes: mosqueWaitingMessage,
          });
        }
      }

      return ok(mapPapanisasiToDTO(created));
    } catch (error) {
      await Promise.allSettled(
        uploadedPhotos.map((item) => this.fileStorage.remove(item.storageKey)),
      );
      const message =
        error instanceof Error ? error.message : "Gagal menyimpan pengajuan papanisasi.";
      return err(new DomainError("INTERNAL_ERROR", message, 500));
    }
  }
}
