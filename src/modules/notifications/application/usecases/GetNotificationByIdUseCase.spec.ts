// src/modules/notifications/application/usecases/GetNotificationByIdUseCase.spec.ts
import { describe, expect, it, vi } from "vitest";
import { GetNotificationByIdUseCase } from "@/modules/notifications/application/usecases/GetNotificationByIdUseCase";
import { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { NotificationMapper } from "@/modules/notifications/domain/mappers/NotificationMapper";
import { NotificationCode } from "@/modules/notifications/domain/value-objects/NotificationCode";

describe("GetNotificationByIdUseCase", () => {
    it("mengembalikan NotificationResponseDTO ketika data ditemukan", async () => {
        // Arrange
        const entity = new NotificationEntity({
            id: "notif-1",
            code: NotificationCode.create("NTF-00000001"),
            eventType: "SUBMISSION_CHANGED",
            channel: "WHATSAPP_WEBSOCKET",
            status: "SENT_VIA_WS",
            targetRoles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
            title: "Perubahan Pengajuan",
            message: "Data pengajuan diperbarui.",
            metadata: {
                actor: { name: "Pengurus" },
                target: { kind: "SUBMISSION", id: "sub-1", name: "Masjid Raya" },
                deliveries: [],
                wsEventName: "notification:whatsapp:dispatch",
            },
            createdAt: new Date("2026-12-10T10:00:00.000Z"),
            updatedAt: new Date("2026-12-10T10:00:00.000Z"),
            deletedAt: null,
        });
        const repo = {
            findById: vi.fn().mockResolvedValue(entity),
        } as unknown as NotificationRepositoryPort;
        const useCase = new GetNotificationByIdUseCase(repo, new NotificationMapper());

        // Act
        const dto = await useCase.execute("notif-1");

        // Assert
        expect(dto?.id).toBe("notif-1");
        expect(dto?.code).toBe("NTF-00000001");
    });

    it("mengembalikan null ketika data tidak ditemukan", async () => {
        // Arrange
        const repo = {
            findById: vi.fn().mockResolvedValue(null),
        } as unknown as NotificationRepositoryPort;
        const useCase = new GetNotificationByIdUseCase(repo, new NotificationMapper());

        // Act
        const dto = await useCase.execute("tidak-ada");

        // Assert
        expect(dto).toBeNull();
    });
});