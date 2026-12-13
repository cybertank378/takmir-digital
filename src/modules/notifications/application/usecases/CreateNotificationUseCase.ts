import type { CreateNotificationRequestDTO } from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type {
    NotificationRepositoryPort,
    NotificationResult,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { toNotificationResponseDTO } from "@/modules/notifications/domain/mappers/NotificationMapper";

export class CreateNotificationUseCase {
    constructor(private readonly repository: NotificationRepositoryPort) { }

    async execute(
        request: CreateNotificationRequestDTO,
    ): Promise<NotificationResult<NotificationResponseDTO>> {
        const title = request.title.trim();
        const message = request.message.trim();
        const stateCode = request.stateCode.trim();

        if (!title || !message || !stateCode) {
            return {
                ok: false,
                error: {
                    code: "VALIDATION_ERROR",
                    message: "Judul, pesan, dan stateCode notifikasi wajib diisi.",
                },
            };
        }

        const created = await this.repository.create({
            ...request,
            title,
            message,
            stateCode,
            waStatus: request.waStatus ?? (request.channel === "IN_APP" ? "SKIPPED" : "PENDING"),
        });

        return {
            ok: true,
            value: toNotificationResponseDTO(created),
        };
    }
}