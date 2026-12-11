// src/modules/notifications/application/usecases/CreateNotificationUseCase.ts
import type { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import type { CreateNotificationRequestDTO } from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import type { NotificationMapper } from "@/modules/notifications/domain/mappers/NotificationMapper";
import { NotificationCode } from "@/modules/notifications/domain/value-objects/NotificationCode";

export class CreateNotificationUseCase {
    private readonly repo: NotificationRepositoryPort;
    private readonly mapper: NotificationMapper;
    private readonly notificationService: NotificationService;

    constructor(
        repo: NotificationRepositoryPort,
        mapper: NotificationMapper,
        notificationService: NotificationService,
    ) {
        this.repo = repo;
        this.mapper = mapper;
        this.notificationService = notificationService;
    }

    async execute(input: CreateNotificationRequestDTO): Promise<NotificationResponseDTO> {
        const id = crypto.randomUUID();
        const code = NotificationCode.create(input.code);
        const now = new Date();
        const trimmedTitle = input.title.trim();
        const trimmedMessage = input.message.trim();

        const draftEntity = new NotificationEntity({
            id,
            code,
            eventType: input.eventType,
            channel: "WHATSAPP_WEBSOCKET",
            status: "PENDING",
            targetRoles: input.targetRoles ?? ["SUPER_ADMIN", "ADMIN_LTMNU"],
            title: trimmedTitle,
            message: trimmedMessage,
            metadata: {
                actor: input.actor,
                target: input.target,
                deliveries: [],
                wsEventName: "notification:whatsapp:dispatch",
            },
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
        });

        await this.repo.save(draftEntity);

        const dispatchResult = await this.notificationService.sendViaWebSocketToAdmins({
            notificationId: id,
            code: code.toString(),
            eventType: input.eventType,
            title: trimmedTitle,
            message: trimmedMessage,
            actor: input.actor,
            target: input.target,
            targetRoles: input.targetRoles,
        });

        const persisted = await this.repo.update(id, {
            status: dispatchResult.status,
            metadata: dispatchResult.metadata,
        });

        return this.mapper.toResponseDTO(persisted ?? draftEntity);
    }
}