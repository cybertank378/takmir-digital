// src/modules/notifications/application/usecases/GetNotificationByIdUseCase.ts
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import type { NotificationMapper } from "@/modules/notifications/domain/mappers/NotificationMapper";

export class GetNotificationByIdUseCase {
    private readonly repo: NotificationRepositoryPort;
    private readonly mapper: NotificationMapper;

    constructor(repo: NotificationRepositoryPort, mapper: NotificationMapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    async execute(id: string, includeDeleted = false): Promise<NotificationResponseDTO | null> {
        const entity = await this.repo.findById(id, includeDeleted);
        return entity ? this.mapper.toResponseDTO(entity) : null;
    }
}