import { describe, expect, it } from "vitest";
import {
    NotificationEntity,
} from "@/modules/notifications/domain/entities/NotificationEntity";
import {
    NotificationMapper,
    type PersistedNotificationRecord,
} from "@/modules/notifications/domain/mappers/NotificationMapper";
import { NotificationCode } from "@/modules/notifications/domain/value-objects/NotificationCode";

describe("NotificationMapper", () => {
    it("mengonversi NotificationEntity menjadi NotificationResponseDTO dengan format ISO", () => {
        // Arrange
        const mapper = new NotificationMapper();
        const createdAt = new Date("2026-12-10T10:00:00.000Z");
        const updatedAt = new Date("2026-12-10T10:05:00.000Z");
        const entity = new NotificationEntity({
            id: "notif-1",
            code: NotificationCode.create("NTF-ABC12345"),
            eventType: "NEW_REGISTRATION",
            channel: "WHATSAPP_WEBSOCKET",
            status: "SENT_VIA_WS",
            targetRoles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
            title: "Pendaftaran Masjid Baru",
            message: "Masjid baru mendaftar dan menunggu verifikasi.",
            metadata: {
                actor: { id: "user-1", name: "Pengurus Masjid", role: "PENGURUS_MASJID" },
                target: {
                    kind: "REGISTRATION",
                    id: "mosque-1",
                    mosqueId: "mosque-1",
                    code: "MSJ-001",
                    name: "Masjid Jami Al Fattah",
                    currentStatus: "DIAJUKAN",
                },
                deliveries: [],
                wsEventName: "notification:whatsapp:dispatch",
                wsPublishedAt: "2026-12-10T10:00:01.000Z",
            },
            createdAt,
            updatedAt,
            deletedAt: null,
        });

        // Act
        const dto = mapper.toResponseDTO(entity);

        // Assert
        expect(dto).toEqual({
            id: "notif-1",
            code: "NTF-ABC12345",
            eventType: "NEW_REGISTRATION",
            channel: "WHATSAPP_WEBSOCKET",
            status: "SENT_VIA_WS",
            targetRoles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
            title: "Pendaftaran Masjid Baru",
            message: "Masjid baru mendaftar dan menunggu verifikasi.",
            metadata: entity.metadata,
            createdAt: "2026-12-10T10:00:00.000Z",
            updatedAt: "2026-12-10T10:05:00.000Z",
            deletedAt: null,
        });
    });

    it("merekonstruksi NotificationEntity dari data persistence", () => {
        // Arrange
        const mapper = new NotificationMapper();
        const record: PersistedNotificationRecord = {
            id: "notif-2",
            code: "NTF-DEF67890",
            eventType: "SUBMISSION_CHANGED",
            channel: "WHATSAPP_WEBSOCKET",
            status: "PARTIAL_FAILED",
            targetRoles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
            title: "Perubahan Pengajuan Fasilitas",
            message: "Pengajuan QR Code LTMNU diperbarui.",
            metadata: {
                actor: { name: "Admin LTMNU" },
                target: { kind: "SUBMISSION", id: "req-1", name: "Masjid Nurul Huda" },
                deliveries: [],
                wsEventName: "notification:whatsapp:dispatch",
            },
            createdAt: "2026-12-10T11:00:00.000Z",
            updatedAt: "2026-12-10T11:01:00.000Z",
            deletedAt: null,
        };

        // Act
        const entity = mapper.toEntityFromPersistence(record);

        // Assert
        expect(entity).toBeInstanceOf(NotificationEntity);
        expect(entity.code.toString()).toBe("NTF-DEF67890");
        expect(entity.createdAt).toBeInstanceOf(Date);
        expect(entity.isDeleted()).toBe(false);
    });
});