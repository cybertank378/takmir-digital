import type { UserRole } from "@prisma/client";
import type { UpdateNotificationRequestDTO } from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type {
    NotificationRepositoryPort,
    NotificationResult,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { toNotificationResponseDTO } from "@/modules/notifications/domain/mappers/NotificationMapper";
import { canMutateNotification } from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";

export interface UpdateNotificationInput {
    readonly id: string;
    readonly actorId: string;
    readonly actorRole: UserRole;
    readonly data: UpdateNotificationRequestDTO;
}

export class UpdateNotificationUseCase {
    constructor(private readonly repository: NotificationRepositoryPort) { }

    async execute(
        input: UpdateNotificationInput,
    ): Promise<NotificationResult<NotificationResponseDTO>> {
        const existing = await this.repository.findById(input.id);

        if (!existing || existing.isDeleted) {
            return {
                ok: false,
                error: {
                    code: "NOT_FOUND",
                    message: "Notifikasi tidak ditemukan.",
                },
            };
        }

        if (!canMutateNotification(input.actorId, input.actorRole, existing.props.userId)) {
            return {
                ok: false,
                error: {
                    code: "FORBIDDEN",
                    message: "Anda tidak memiliki izin untuk mengubah notifikasi ini.",
                },
            };
        }

        const payload: UpdateNotificationRequestDTO = {
            ...input.data,
            readAt:
                input.data.isRead === true
                    ? (input.data.readAt ?? existing.props.readAt ?? new Date())
                    : input.data.isRead === false
                        ? null
                        : input.data.readAt,
        };

        const updated = await this.repository.update(input.id, payload);

        return {
            ok: true,
            value: toNotificationResponseDTO(updated),
        };
    }
}