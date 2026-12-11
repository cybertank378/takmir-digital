// src/modules/notifications/application/services/NotificationService.spec.ts
import { describe, expect, it, vi } from "vitest";
import { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import type {
    AdminRecipientProviderPort,
    WebSocketWhatsAppGatewayPort,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";

describe("NotificationService", () => {
    it("menormalkan nomor WA aktif untuk SUPER_ADMIN dan ADMIN_LTMNU serta mengirim via WebSocket", async () => {
        // Arrange
        const recipientProvider: AdminRecipientProviderPort = {
            listSuperAdminsAndLtmnuAdmins: vi.fn().mockResolvedValue([
                {
                    id: "u-1",
                    name: "Super Admin Pusat",
                    role: "SUPER_ADMIN",
                    whatsappPhone: "0812-3456-7890",
                    isActive: true,
                },
                {
                    id: "u-2",
                    name: "Admin LTMNU Kota Tangerang",
                    role: "ADMIN_LTMNU",
                    whatsappPhone: "+62 857-9876-5432",
                    isActive: true,
                },
                {
                    id: "u-3",
                    name: "Admin LTMNU Nonaktif",
                    role: "ADMIN_LTMNU",
                    whatsappPhone: "08111111111",
                    isActive: false,
                },
            ]),
        };

        const wsGateway: WebSocketWhatsAppGatewayPort = {
            emitWhatsAppNotificationViaWebSocket: vi.fn().mockResolvedValue([
                {
                    recipientId: "u-1",
                    recipientName: "Super Admin Pusat",
                    recipientRole: "SUPER_ADMIN",
                    phone: "6281234567890",
                    delivered: true,
                    providerMessageId: "msg-1",
                    sentAt: "2026-12-10T16:00:00.000Z",
                },
                {
                    recipientId: "u-2",
                    recipientName: "Admin LTMNU Kota Tangerang",
                    recipientRole: "ADMIN_LTMNU",
                    phone: "6285798765432",
                    delivered: true,
                    providerMessageId: "msg-2",
                    sentAt: "2026-12-10T16:00:00.000Z",
                },
            ]),
        };

        const service = new NotificationService(recipientProvider, wsGateway);

        // Act
        const result = await service.sendViaWebSocketToAdmins({
            notificationId: "notif-100",
            code: "NTF-100",
            eventType: "NEW_REGISTRATION",
            title: "Pendaftaran Masjid Baru",
            message: "Masjid Al Hidayah mengajukan pendaftaran baru.",
            actor: { id: "user-pendaftar", name: "Budi Santoso", role: "PENGURUS_MASJID" },
            target: {
                kind: "REGISTRATION",
                id: "mosque-100",
                mosqueId: "mosque-100",
                code: "MSJ-010",
                name: "Masjid Al Hidayah",
                currentStatus: "DIAJUKAN",
            },
        });

        // Assert
        expect(result.status).toBe("SENT_VIA_WS");
        expect(result.metadata.deliveries).toHaveLength(2);
        expect(wsGateway.emitWhatsAppNotificationViaWebSocket).toHaveBeenCalledTimes(1);
        expect(wsGateway.emitWhatsAppNotificationViaWebSocket).toHaveBeenCalledWith(
            expect.objectContaining({
                event: "notification:whatsapp:dispatch",
                eventType: "NEW_REGISTRATION",
                recipients: [
                    {
                        recipientId: "u-1",
                        name: "Super Admin Pusat",
                        role: "SUPER_ADMIN",
                        phone: "6281234567890",
                    },
                    {
                        recipientId: "u-2",
                        name: "Admin LTMNU Kota Tangerang",
                        role: "ADMIN_LTMNU",
                        phone: "6285798765432",
                    },
                ],
            }),
        );
    });

    it("menandai PARTIAL_FAILED jika sebagian pengiriman gagal atau nomor WA tidak valid", async () => {
        // Arrange
        const recipientProvider: AdminRecipientProviderPort = {
            listSuperAdminsAndLtmnuAdmins: vi.fn().mockResolvedValue([
                {
                    id: "u-1",
                    name: "Super Admin",
                    role: "SUPER_ADMIN",
                    whatsappPhone: "08123456789",
                    isActive: true,
                },
                {
                    id: "u-2",
                    name: "Admin LTMNU",
                    role: "ADMIN_LTMNU",
                    whatsappPhone: "abc",
                    isActive: true,
                },
            ]),
        };

        const wsGateway: WebSocketWhatsAppGatewayPort = {
            emitWhatsAppNotificationViaWebSocket: vi.fn().mockResolvedValue([
                {
                    recipientId: "u-1",
                    recipientName: "Super Admin",
                    recipientRole: "SUPER_ADMIN",
                    phone: "628123456789",
                    delivered: true,
                    sentAt: "2026-12-10T16:00:00.000Z",
                },
            ]),
        };

        const service = new NotificationService(recipientProvider, wsGateway);

        // Act
        const result = await service.sendViaWebSocketToAdmins({
            notificationId: "notif-101",
            code: "NTF-101",
            eventType: "APPROVAL_CHANGED",
            title: "Perubahan Persetujuan Verifikasi",
            message: "Status verifikasi berubah menjadi TERVERIFIKASI.",
            actor: { id: "admin-1", name: "Admin LTMNU", role: "ADMIN_LTMNU" },
            target: {
                kind: "APPROVAL",
                id: "mosque-101",
                name: "Masjid Darussalam",
                previousStatus: "DIREKOMENDASIKAN",
                currentStatus: "TERVERIFIKASI",
            },
        });

        // Assert
        expect(result.status).toBe("PARTIAL_FAILED");
        expect(result.metadata.deliveries).toHaveLength(2);
    });

    it("memformat pesan WhatsApp sesuai jenis peristiwa SUBMISSON_CHANGED", () => {
        // Arrange
        const recipientProvider: AdminRecipientProviderPort = {
            listSuperAdminsAndLtmnuAdmins: vi.fn().mockResolvedValue([]),
        };
        const wsGateway: WebSocketWhatsAppGatewayPort = {
            emitWhatsAppNotificationViaWebSocket: vi.fn().mockResolvedValue([]),
        };
        const service = new NotificationService(recipientProvider, wsGateway);

        // Act
        const text = service.formatWhatsAppMessage(
            {
                notificationId: "notif-102",
                code: "NTF-102",
                eventType: "SUBMISSION_CHANGED",
                title: "Perubahan Pengajuan Plang NU",
                message: "Pengurus masjid memperbarui data pengajuan.",
                actor: { name: "Pengurus Masjid" },
                target: { kind: "SUBMISSION", id: "req-1", code: "REQ-01", name: "Masjid Agung" },
            },
            "Admin LTMNU",
            "ADMIN_LTMNU",
            "2026-12-10T16:10:00.000Z",
        );

        // Assert
        expect(text).toContain("*[PERUBAHAN PENGAJUAN]*");
        expect(text).toContain("Masjid Agung (REQ-01)");
    });
});