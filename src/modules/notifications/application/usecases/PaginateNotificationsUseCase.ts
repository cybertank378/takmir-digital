import type { UserRole } from "@prisma/client";
import type { PaginateNotificationsRequestDTO } from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { PaginatedNotificationsResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type {
    NotificationRepositoryPort,
    NotificationResult,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { toPaginatedNotificationsResponseDTO } from "@/modules/notifications/domain/mappers/NotificationMapper";

export interface PaginateNotificationsInput {
    readonly actorId: string;
    readonly actorRole: UserRole;
    readonly query: PaginateNotificationsRequestDTO;
}

export class PaginateNotificationsUseCase {
    constructor(private readonly repository: NotificationRepositoryPort) { }

    async execute(
        input: PaginateNotificationsInput,
    ): Promise<NotificationResult<PaginatedNotificationsResponseDTO>> {
        const page = Math.max(1, Math.floor(input.query.page));
        const limit = Math.min(100, Math.max(1, Math.floor(input.query.limit)));

        // Semua role (termasuk SUPER_ADMIN pada Notification Bell) secara default
        // hanya melihat notifikasi miliknya sendiri agar unreadCount akurat & tidak bocor.
        // SUPER_ADMIN tetap dapat memfilter userId tertentu secara eksplisit untuk audit.
        const scopedFilter =
            input.actorRole === "SUPER_ADMIN"
                ? {
                    ...input.query.filter,
                    userId: input.query.filter.userId ?? input.actorId,
                }
                : {
                    ...input.query.filter,
                    userId: input.actorId,
                    includeDeleted: false,
                };

        const result = await this.repository.paginate({
            page,
            limit,
            filter: scopedFilter,
            include: input.query.include,
        });

        return {
            ok: true,
            value: toPaginatedNotificationsResponseDTO({
                items: result.items,
                total: result.total,
                unreadCount: result.unreadCount,
                page,
                limit,
            }),
        };
    }
}