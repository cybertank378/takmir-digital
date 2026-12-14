import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import { NotificationCategory, PublicationStatus, UserRole } from "@/libs/enums";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type {
    SubmitPublicationRequestDTO,
    UploadedEvidenceFileDTO,
} from "@/modules/publication/domain/dto/PublicationRequestDTO";
import type { PublicationResponseDTO } from "@/modules/publication/domain/dto/PublicationResponseDTO";
import {
    PUBLICATION_RULES,
    PublicationEntity,
} from "@/modules/publication/domain/entities/PublicationEntity";
import type { PublicationRepositoryPort } from "@/modules/publication/domain/interfaces/PublicationInterfaces";
import { mapPublicationToDTO } from "@/modules/publication/domain/mappers/PublicationMapper";
import { assertCanSubmitPublication } from "@/modules/publication/domain/policies/PublicationAuthorizationPolicy";
import type { PublicationActor } from "@/modules/publication/domain/types/PublicationMetadata";

const MIME_TO_EXT: Readonly<Record<string, string>> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
};

interface ValidatedEvidenceUpload {
    readonly file: UploadedEvidenceFileDTO;
    readonly ext: string;
    readonly sortOrder: number;
}

export class CreatePublicationUseCase {
    constructor(
        private readonly repository: PublicationRepositoryPort,
        private readonly fileStorage: FileStorageInterface,
        private readonly workflowNotifier?: WorkflowNotificationPort,
    ) { }

    async execute(
        actor: PublicationActor,
        dto: SubmitPublicationRequestDTO,
    ): Promise<Result<PublicationResponseDTO, DomainError>> {
        const authResult = assertCanSubmitPublication(actor);
        if (!authResult.ok) {
            return authResult;
        }

        const entityResult = PublicationEntity.createNew({
            mosqueId: dto.mosqueId,
            submittedById: actor.userId,
            chronology: dto.chronology,
            evidenceCount: dto.files.length,
        });
        if (!entityResult.ok) {
            return entityResult;
        }

        const validatedFiles: ValidatedEvidenceUpload[] = [];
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
            if (
                file.sizeBytes <= 0 ||
                file.sizeBytes > PUBLICATION_RULES.MAX_FILE_SIZE_BYTES
            ) {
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
            return err(
                new DomainError("NOT_FOUND", "Data masjid tidak ditemukan.", 404),
            );
        }

        if (mosque.verificationStatus !== "TERVERIFIKASI") {
            return err(
                new DomainError(
                    "BAD_REQUEST",
                    "Hanya masjid yang sudah TERVERIFIKASI yang dapat diajukan publikasinya.",
                    400,
                ),
            );
        }

        if (mosque.publicationStatus === "DISETUJUI") {
            return err(
                new DomainError(
                    "CONFLICT",
                    "Masjid ini sudah dipublikasikan sebelumnya.",
                    409,
                ),
            );
        }

        const hasPending = await this.repository.hasPendingRequestForMosque(
            dto.mosqueId,
        );
        if (hasPending) {
            return err(
                new DomainError(
                    "CONFLICT",
                    "Masjid ini masih memiliki pengajuan publikasi yang menunggu persetujuan SuperAdmin.",
                    409,
                ),
            );
        }

        const uploadedEvidences: {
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
                    folder: `publication-evidences/${dto.mosqueId}`,
                });

                uploadedEvidences.push({
                    storageKey: stored.storageKey,
                    fileName: file.fileName,
                    mimeType: file.mimeType,
                    sizeBytes: stored.sizeBytes,
                    sortOrder,
                });
            }

            const entity = entityResult.value;
            const created = await this.repository.createWithEvidences({
                mosqueId: entity.mosqueId,
                submittedById: entity.submittedById,
                chronology: entity.chronology,
                status: entity.status,
                submittedAt: entity.sla.submittedAt,
                slaDueAt: entity.sla.dueAt,
                evidences: uploadedEvidences,
            });

            if (this.workflowNotifier) {
                const payload = {
                    actor: {
                        userId: actor.userId,
                        role: actor.role,
                    },
                    category: NotificationCategory.PUBLICATION,
                    mosqueId: created.mosqueId,
                    referenceId: created.id,
                    mosqueName: created.mosqueName,
                    ltmnuCode: created.mosqueLtmnuCode,
                    serviceLabel: "Publikasi Masjid",
                    publicationStatus: PublicationStatus.MENUNGGU_PERSETUJUAN,
                    escalatedByAdminId: actor.userId,
                    targetRoles: [UserRole.SUPER_ADMIN],
                    notes: created.chronology,
                };
                if (this.workflowNotifier.notifyPhase2Escalation) {
                    await this.workflowNotifier.notifyPhase2Escalation(payload);
                } else {
                    await this.workflowNotifier.notifySubmission(payload);
                }
            }

            return ok(mapPublicationToDTO(created));
        } catch (error) {
            await Promise.allSettled(
                uploadedEvidences.map((item) => this.fileStorage.remove(item.storageKey)),
            );
            const message =
                error instanceof Error
                    ? error.message
                    : "Gagal menyimpan pengajuan publikasi.";
            return err(new DomainError("INTERNAL_ERROR", message, 500));
        }
    }
}