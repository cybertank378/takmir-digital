import type { UserRole } from "@prisma/client";
import type {
    NotificationRepositoryPort,
    NotificationResult,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { canMutateNotification } from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";

export interface DeleteNotificationInput {
    readonly id: string;
    readonly actorId: string;
    readonly actorRole: UserRole;
}

export class DeleteNotificationUseCase {
    constructor(private readonly repository: NotificationRepositoryPort) { }

    async execute(
        input: DeleteNotificationInput,
    ): Promise<NotificationResult<{ readonly id: string; readonly deleted: true }>> {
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
                    message: "Anda tidak memiliki izin untuk menghapus notifikasi ini.",
                },
            };
        }

        await this.repository.softDelete(input.id);

        return {
            ok: true,
            value: { id: input.id, deleted: true },
        };
    }
}