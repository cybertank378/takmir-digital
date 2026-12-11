// src/modules/notifications/application/usecases/RestoreNotificationUseCase.ts
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";

export class RestoreNotificationUseCase {
    private readonly repo: NotificationRepositoryPort;

    constructor(repo: NotificationRepositoryPort) {
        this.repo = repo;
    }

    async execute(id: string): Promise<boolean> {
        return this.repo.restore(id);
    }
}