import { describe, expect, it, vi } from "vitest";
import { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import { CreateNotificationUseCase } from "@/modules/notifications/application/usecases/CreateNotificationUseCase";
import type {
    AdminRecipientProviderPort,
    NotificationRepositoryPort,
    WebSocketWhatsAppGatewayPort,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { NotificationMapper } from "@/modules/notifications/domain/mappers/NotificationMapper";

describe("CreateNotificationUseCase", () => {
    it("menyimpan notifikasi awal, mengirim via WebSocket ke admin, lalu memperbarui status", async () => {
        // Arrange
        let storedEntity = null as Awaited<ReturnType<NotificationRepositoryPort["save"]>> | null;
        const repo: NotificationRepositoryPort = {
            save: vi.fn(async (entity) => {
                storedEntity = entity;
                return entity;
            }),
            update: vi.fn(async (_id, patch) => {
                if (!storedEntity) return null;
                storedEntity = {
                    ...storedEntity,
                    status: patch.status ?? storedEntity.status,
                    metadata: patch.metadata ?? storedEntity.metadata,
                    updatedAt: new Date(),
                    isDeleted: storedEntity.isDeleted.bind(storedEntity),
                };
                return storedEntity;
            }),
            findById: vi.fn(async () => storedEntity),
            paginate: vi.fn(async () => ({ items: [], total: 0 })),
            softDelete: vi.fn(async () => false),
            restore: vi.fn(async () => false),
        };

        const recipientProvider: AdminRecipientProviderPort = {
            listSuperAdminsAndLtmnuAdmins: vi.fn().mockResolvedValue([
                {
                    id: "admin-ltmnu-1",
                    name: "Admin LTMNU",
                    role: "ADMIN_LTMNU",
                    whatsappPhone: "081298765432",
                    isActive: true,
                },
            ]),
        };

        const wsGateway: WebSocketWhatsAppGatewayPort = {
            emitWhatsAppNotificationViaWebSocket: vi.fn().mockResolvedValue([
                {
                    recipientId: "admin-ltmnu-1",
                    recipientName: "Admin LTMNU",
                    recipientRole: "ADMIN_LTMNU",
                    phone: "6281298765432",
                    delivered: true,
                    providerMessageId: "ws-msg-99",
                    sentAt: "2026-12-10T16:20:00.000Z",
                },
            ]),
        };

        const useCase = new CreateNotificationUseCase(
            repo,
            new NotificationMapper(),
            new NotificationService(recipientProvider, wsGateway),
        );

        // Act
        const response = await useCase.execute({
            eventType: "NEW_REGISTRATION",
            title: "Pendaftaran Baru Pengurus Masjid",
            message: "Akun pengurus masjid baru menunggu persetujuan.",
            actor: { id: "u-baru", name: "Ahmad Fauzi", role: "PENGURUS_MASJID" },
            target: {
                kind: "REGISTRATION",
                id: "reg-1",
                name: "Masjid Al Ikhlas",
                currentStatus: "MENUNGGU_PERSETUJUAN",
            },
        });

        // Assert
        expect(repo.save).toHaveBeenCalledTimes(1);
        expect(wsGateway.emitWhatsAppNotificationViaWebSocket).toHaveBeenCalledTimes(1);
        expect(repo.update).toHaveBeenCalledTimes(1);
        expect(response.status).toBe("SENT_VIA_WS");
        expect(response.channel).toBe("WHATSAPP_WEBSOCKET");
        expect(response.metadata.deliveries).toHaveLength(1);
    });
});