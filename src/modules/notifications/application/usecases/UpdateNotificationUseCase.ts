// src/modules/notifications/application/usecases/UpdateNotificationUseCase.ts
import type { UpdateNotificationRequestDTO } from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import type { NotificationMapper } from "@/modules/notifications/domain/mappers/NotificationMapper";

export class UpdateNotificationUseCase {
    private readonly repo: NotificationRepositoryPort;
    private readonly mapper: NotificationMapper;

    constructor(repo: NotificationRepositoryPort, mapper: NotificationMapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    async execute(
        id: string,
        payload: UpdateNotificationRequestDTO,
    ): Promise<NotificationResponseDTO | null> {
        const updated = await this.repo.update(id, {
            title: payload.title !== undefined ? payload.title.trim() : undefined,
            message: payload.message !== undefined ? payload.message.trim() : undefined,
            status: payload.status,
        });
        return updated ? this.mapper.toResponseDTO(updated) : null;
    }
}