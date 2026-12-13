import { CreateNotificationUseCase } from "@/modules/notifications/application/usecases/CreateNotificationUseCase";
import {
    type DeleteNotificationInput,
    DeleteNotificationUseCase,
} from "@/modules/notifications/application/usecases/DeleteNotificationUseCase";
import {
    type GetNotificationByIdInput,
    GetNotificationByIdUseCase,
} from "@/modules/notifications/application/usecases/GetNotificationByIdUseCase";
import {
    type PaginateNotificationsInput,
    PaginateNotificationsUseCase,
} from "@/modules/notifications/application/usecases/PaginateNotificationsUseCase";
import {
    type RestoreNotificationInput,
    RestoreNotificationUseCase,
} from "@/modules/notifications/application/usecases/RestoreNotificationUseCase";
import {
    type SendWorkflowStatusBlastOptions,
    SendWorkflowStatusBlastUseCase,
} from "@/modules/notifications/application/usecases/SendWorkflowStatusBlastUseCase";
import {
    type UpdateNotificationInput,
    UpdateNotificationUseCase,
} from "@/modules/notifications/application/usecases/UpdateNotificationUseCase";
import type {
    CreateNotificationRequestDTO,
    SendWorkflowStatusBlastRequestDTO,
} from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type {
    NotificationResponseDTO,
    PaginatedNotificationsResponseDTO,
    WhatsAppQueueDrainSummaryDTO,
    WorkflowStatusBlastResponseDTO,
} from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import type {
    NotificationRepositoryPort,
    NotificationResult,
    WhatsAppGatewayPort,
    WhatsAppQueuePort,
    WhatsAppQueueStats,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";

export class NotificationService {
    private readonly createUseCase: CreateNotificationUseCase;
    private readonly getByIdUseCase: GetNotificationByIdUseCase;
    private readonly paginateUseCase: PaginateNotificationsUseCase;
    private readonly updateUseCase: UpdateNotificationUseCase;
    private readonly deleteUseCase: DeleteNotificationUseCase;
    private readonly restoreUseCase: RestoreNotificationUseCase;
    private readonly sendBlastUseCase: SendWorkflowStatusBlastUseCase;
    private readonly whatsAppQueue?: WhatsAppQueuePort;

    constructor(
        private readonly repository: NotificationRepositoryPort,
        whatsAppGateway: WhatsAppGatewayPort,
        blastOptions?: SendWorkflowStatusBlastOptions,
    ) {
        this.whatsAppQueue = blastOptions?.whatsAppQueue;
        this.createUseCase = new CreateNotificationUseCase(repository);
        this.getByIdUseCase = new GetNotificationByIdUseCase(repository);
        this.paginateUseCase = new PaginateNotificationsUseCase(repository);
        this.updateUseCase = new UpdateNotificationUseCase(repository);
        this.deleteUseCase = new DeleteNotificationUseCase(repository);
        this.restoreUseCase = new RestoreNotificationUseCase(repository);
        this.sendBlastUseCase = new SendWorkflowStatusBlastUseCase(
            repository,
            whatsAppGateway,
            blastOptions,
        );
    }

    async create(
        request: CreateNotificationRequestDTO,
    ): Promise<NotificationResult<NotificationResponseDTO>> {
        return this.createUseCase.execute(request);
    }

    async getById(
        input: GetNotificationByIdInput,
    ): Promise<NotificationResult<NotificationResponseDTO>> {
        return this.getByIdUseCase.execute(input);
    }

    async paginate(
        input: PaginateNotificationsInput,
    ): Promise<NotificationResult<PaginatedNotificationsResponseDTO>> {
        return this.paginateUseCase.execute(input);
    }

    async update(
        input: UpdateNotificationInput,
    ): Promise<NotificationResult<NotificationResponseDTO>> {
        return this.updateUseCase.execute(input);
    }

    async markAllAsRead(
        actorId: string,
    ): Promise<NotificationResult<{ readonly updatedCount: number }>> {
        const trimmedUserId = actorId.trim();
        if (!trimmedUserId) {
            return {
                ok: false,
                error: {
                    code: "VALIDATION_ERROR",
                    message: "ID pengguna wajib diisi untuk menandai semua notifikasi.",
                },
            };
        }

        const updatedCount = await this.repository.markAllAsRead(trimmedUserId);
        return {
            ok: true,
            value: { updatedCount },
        };
    }

    async delete(
        input: DeleteNotificationInput,
    ): Promise<NotificationResult<{ readonly id: string; readonly deleted: true }>> {
        return this.deleteUseCase.execute(input);
    }

    async restore(
        input: RestoreNotificationInput,
    ): Promise<NotificationResult<NotificationResponseDTO>> {
        return this.restoreUseCase.execute(input);
    }

    async sendWorkflowStatusBlast(
        request: SendWorkflowStatusBlastRequestDTO,
    ): Promise<NotificationResult<WorkflowStatusBlastResponseDTO>> {
        return this.sendBlastUseCase.execute(request);
    }

    async processWhatsAppQueue(
        limit = 50,
    ): Promise<NotificationResult<WhatsAppQueueDrainSummaryDTO>> {
        if (!this.whatsAppQueue) {
            return {
                ok: true,
                value: {
                    processedCount: 0,
                    sentCount: 0,
                    retriedCount: 0,
                    failedCount: 0,
                    skippedCount: 0,
                    remainingQueuedCount: 0,
                },
            };
        }

        const summary = await this.whatsAppQueue.drainDueJobs(limit);
        return {
            ok: true,
            value: summary,
        };
    }

    getWhatsAppQueueStats(): WhatsAppQueueStats {
        if (!this.whatsAppQueue) {
            return {
                queuedCount: 0,
                isProcessing: false,
                maxAttempts: 0,
                delayMs: 0,
                retryBaseDelayMs: 0,
            };
        }

        return this.whatsAppQueue.getStats();
    }
}