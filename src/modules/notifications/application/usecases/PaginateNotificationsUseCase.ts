// src/modules/notifications/application/usecases/PaginateNotificationsUseCase.ts
import { NotificationQueryBuilder } from "@/modules/notifications/domain/builders/NotificationQueryBuilder";
import type { PaginateNotificationsQueryDTO } from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { PaginatedNotificationsResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import type { NotificationMapper } from "@/modules/notifications/domain/mappers/NotificationMapper";

export class PaginateNotificationsUseCase {
    private readonly repo: NotificationRepositoryPort;
    private readonly mapper: NotificationMapper;

    constructor(repo: NotificationRepositoryPort, mapper: NotificationMapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    async execute(query: PaginateNotificationsQueryDTO): Promise<PaginatedNotificationsResponseDTO> {
        const normalizedQuery = new NotificationQueryBuilder()
            .withPagination(query.page, query.pageSize)
            .withFilter({
                search: query.search,
                eventType: query.eventType,
                status: query.status,
                targetRole: query.targetRole,
                mosqueId: query.mosqueId,
                includeDeleted: query.includeDeleted,
            })
            .build();

        const paginated = await this.repo.paginate(normalizedQuery);
        const totalPages = Math.max(1, Math.ceil(paginated.total / normalizedQuery.pageSize));

        return {
            items: paginated.items.map((entity) => this.mapper.toResponseDTO(entity)),
            total: paginated.total,
            page: normalizedQuery.page,
            pageSize: normalizedQuery.pageSize,
            totalPages,
        };
    }
}