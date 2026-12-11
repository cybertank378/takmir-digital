// src/modules/notifications/application/usecases/DeleteNotificationUseCase.spec.ts
import { describe, expect, it, vi } from "vitest";
import { DeleteNotificationUseCase } from "@/modules/notifications/application/usecases/DeleteNotificationUseCase";
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";

describe("DeleteNotificationUseCase", () => {
    it("melakukan soft delete dan mengembalikan true jika berhasil", async () => {
        // Arrange
        const repo = {
            softDelete: vi.fn().mockResolvedValue(true),
        } as unknown as NotificationRepositoryPort;
        const useCase = new DeleteNotificationUseCase(repo);

        // Act
        const deleted = await useCase.execute("notif-1");

        // Assert
        expect(deleted).toBe(true);
        expect(repo.softDelete).toHaveBeenCalledWith("notif-1");
    });
});