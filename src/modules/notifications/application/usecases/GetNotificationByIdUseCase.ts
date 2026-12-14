import type { UserRole } from "@prisma/client";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type {
    NotificationRepositoryPort,
    NotificationResult,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { toNotificationResponseDTO } from "@/modules/notifications/domain/mappers/NotificationMapper";
import { canViewNotification } from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";

export interface GetNotificationByIdInput {
    readonly id: string;
    readonly actorId: string;
    readonly actorRole: UserRole;
}

export class GetNotificationByIdUseCase {
    constructor(private readonly repository: NotificationRepositoryPort) { }

    async execute(
        input: GetNotificationByIdInput,
    ): Promise<NotificationResult<NotificationResponseDTO>> {
        const entity = await this.repository.findById(input.id);

        if (!entity || entity.isDeleted) {
            return {
                ok: false,
                error: {
                    code: "NOT_FOUND",
                    message: "Notifikasi tidak ditemukan.",
                },
            };
        }

        if (!canViewNotification(input.actorId, input.actorRole, entity.props.userId)) {
            return {
                ok: false,
                error: {
                    code: "FORBIDDEN",
                    message: "Anda tidak memiliki izin untuk melihat notifikasi ini.",
                },
            };
        }

        return {
            ok: true,
            value: toNotificationResponseDTO(entity),
        };
    }
}