import { describe, expect, it, vi } from "vitest";
import { RestoreNotificationUseCase } from "@/modules/notifications/application/usecases/RestoreNotificationUseCase";
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";

describe("RestoreNotificationUseCase", () => {
    it("memulihkan data notifikasi yang terhapus dan mengembalikan true", async () => {
        // Arrange
        const repo = {
            restore: vi.fn().mockResolvedValue(true),
        } as unknown as NotificationRepositoryPort;
        const useCase = new RestoreNotificationUseCase(repo);

        // Act
        const restored = await useCase.execute("notif-1");

        // Assert
        expect(restored).toBe(true);
        expect(repo.restore).toHaveBeenCalledWith("notif-1");
    });

    it("mengembalikan false jika notifikasi tidak ditemukan atau tidak terhapus", async () => {
        // Arrange
        const repo = {
            restore: vi.fn().mockResolvedValue(false),
        } as unknown as NotificationRepositoryPort;
        const useCase = new RestoreNotificationUseCase(repo);

        // Act
        const restored = await useCase.execute("notif-missing");

        // Assert
        expect(restored).toBe(false);
    });
});