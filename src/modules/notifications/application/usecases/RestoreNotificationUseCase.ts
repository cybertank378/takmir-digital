import type { UserRole } from "@prisma/client";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type {
    NotificationRepositoryPort,
    NotificationResult,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { toNotificationResponseDTO } from "@/modules/notifications/domain/mappers/NotificationMapper";
import { canRestoreNotification } from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";

export interface RestoreNotificationInput {
    readonly id: string;
    readonly actorId: string;
    readonly actorRole: UserRole;
}

export class RestoreNotificationUseCase {
    constructor(private readonly repository: NotificationRepositoryPort) { }

    async execute(
        input: RestoreNotificationInput,
    ): Promise<NotificationResult<NotificationResponseDTO>> {
        const existing = await this.repository.findById(input.id);

        if (!existing) {
            return {
                ok: false,
                error: {
                    code: "NOT_FOUND",
                    message: "Notifikasi tidak ditemukan.",
                },
            };
        }

        if (!canRestoreNotification(input.actorId, input.actorRole, existing.props.userId)) {
            return {
                ok: false,
                error: {
                    code: "FORBIDDEN",
                    message: "Anda tidak memiliki izin untuk memulihkan notifikasi ini.",
                },
            };
        }

        if (!existing.isDeleted) {
            return {
                ok: true,
                value: toNotificationResponseDTO(existing),
            };
        }

        const restored = await this.repository.restore(input.id);

        return {
            ok: true,
            value: toNotificationResponseDTO(restored),
        };
    }
}