// src/modules/notifications/application/usecases/UpdateNotificationUseCase.spec.ts
import { describe, expect, it, vi } from "vitest";
import { UpdateNotificationUseCase } from "@/modules/notifications/application/usecases/UpdateNotificationUseCase";
import { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { NotificationMapper } from "@/modules/notifications/domain/mappers/NotificationMapper";
import { NotificationCode } from "@/modules/notifications/domain/value-objects/NotificationCode";

describe("UpdateNotificationUseCase", () => {
    it("memperbarui judul, pesan, atau status notifikasi", async () => {
        // Arrange
        const updatedEntity = new NotificationEntity({
            id: "notif-5",
            code: NotificationCode.create("NTF-00000005"),
            eventType: "SUBMISSION_CHANGED",
            channel: "WHATSAPP_WEBSOCKET",
            status: "SENT_VIA_WS",
            targetRoles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
            title: "Judul Diperbarui",
            message: "Pesan diperbarui.",
            metadata: {
                actor: { name: "Admin LTMNU" },
                target: { kind: "SUBMISSION", id: "sub-5", name: "Masjid Baiturrahman" },
                deliveries: [],
                wsEventName: "notification:whatsapp:dispatch",
            },
            createdAt: new Date("2026-12-10T10:00:00.000Z"),
            updatedAt: new Date("2026-12-10T10:30:00.000Z"),
            deletedAt: null,
        });
        const repo = {
            update: vi.fn().mockResolvedValue(updatedEntity),
        } as unknown as NotificationRepositoryPort;
        const useCase = new UpdateNotificationUseCase(repo, new NotificationMapper());

        // Act
        const result = await useCase.execute("notif-5", {
            title: "  Judul Diperbarui  ",
            status: "SENT_VIA_WS",
        });

        // Assert
        expect(repo.update).toHaveBeenCalledWith("notif-5", {
            title: "Judul Diperbarui",
            message: undefined,
            status: "SENT_VIA_WS",
        });
        expect(result?.title).toBe("Judul Diperbarui");
    });
});