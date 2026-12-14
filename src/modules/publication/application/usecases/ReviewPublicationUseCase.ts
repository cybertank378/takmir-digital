import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import { NotificationCategory, PublicationStatus, UserRole } from "@/libs/enums";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { ReviewPublicationRequestDTO } from "@/modules/publication/domain/dto/PublicationRequestDTO";
import type { PublicationResponseDTO } from "@/modules/publication/domain/dto/PublicationResponseDTO";
import { PublicationEntity } from "@/modules/publication/domain/entities/PublicationEntity";
import type { PublicationRepositoryPort } from "@/modules/publication/domain/interfaces/PublicationInterfaces";
import { mapPublicationToDTO } from "@/modules/publication/domain/mappers/PublicationMapper";
import { assertCanReviewPublication } from "@/modules/publication/domain/policies/PublicationAuthorizationPolicy";
import type { PublicationActor } from "@/modules/publication/domain/types/PublicationMetadata";

export class ReviewPublicationUseCase {
    constructor(
        private readonly repository: PublicationRepositoryPort,
        private readonly workflowNotifier?: WorkflowNotificationPort,
    ) { }

    async execute(
        actor: PublicationActor,
        dto: ReviewPublicationRequestDTO,
    ): Promise<Result<PublicationResponseDTO, DomainError>> {
        const authResult = assertCanReviewPublication(actor);
        if (!authResult.ok) {
            return authResult;
        }

        const existing = await this.repository.findById(dto.publicationRequestId);
        if (!existing) {
            return err(
                new DomainError(
                    "NOT_FOUND",
                    "Data pengajuan publikasi tidak ditemukan.",
                    404,
                ),
            );
        }

        const transitionResult = PublicationEntity.validateReviewTransition(
            existing.status,
            dto.decision,
            dto.reviewNotes,
        );
        if (!transitionResult.ok) {
            return transitionResult;
        }

        const updated = await this.repository.reviewAndSyncMosque({
            id: existing.id,
            mosqueId: existing.mosqueId,
            decision: dto.decision,
            reviewedById: actor.userId,
            reviewedAt: new Date(),
            reviewNotes: dto.reviewNotes?.trim() || null,
        });

        if (this.workflowNotifier) {
            const payload = {
                actor: {
                    userId: actor.userId,
                    role: actor.role,
                },
                category: NotificationCategory.PUBLICATION,
                mosqueId: updated.mosqueId,
                referenceId: updated.id,
                mosqueName: updated.mosqueName,
                ltmnuCode: updated.mosqueLtmnuCode,
                serviceLabel: "Publikasi Masjid",
                publicationStatus:
                    dto.decision === "DISETUJUI"
                        ? PublicationStatus.DISETUJUI
                        : PublicationStatus.DITOLAK,
                escalatedByAdminId: updated.submittedById,
                targetRoles: [UserRole.PENGURUS_MASJID],
                targetUserIds: [updated.submittedById],
                notes: updated.reviewNotes ?? undefined,
            };

            if (this.workflowNotifier.notifyPhase3Decision) {
                await this.workflowNotifier.notifyPhase3Decision(payload);
            } else if (dto.decision === "DISETUJUI") {
                await this.workflowNotifier.notifyApproval(payload);
            } else {
                await this.workflowNotifier.notifyRejection(payload);
            }
        }

        return ok(mapPublicationToDTO(updated));
    }
}