// src/modules/notifications/application/usecases/DeleteNotificationUseCase.ts
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";

export class DeleteNotificationUseCase {
    private readonly repo: NotificationRepositoryPort;

    constructor(repo: NotificationRepositoryPort) {
        this.repo = repo;
    }

    async execute(id: string): Promise<boolean> {
        return this.repo.softDelete(id);
    }
}