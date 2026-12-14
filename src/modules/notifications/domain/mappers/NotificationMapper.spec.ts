import { describe, expect, it } from "vitest";
import {
    NotificationEntity,
    type NotificationEntityProps,
} from "@/modules/notifications/domain/entities/NotificationEntity";
import {
    toNotificationResponseDTO,
    toPaginatedNotificationsResponseDTO,
} from "@/modules/notifications/domain/mappers/NotificationMapper";

function createEntity(
    overrides: Partial<NotificationEntityProps> = {},
): NotificationEntity {
    const createdAt = new Date("2026-12-01T08:00:00.000Z");
    const updatedAt = new Date("2026-12-01T08:30:00.000Z");

    return new NotificationEntity({
        id: "11111111-1111-4111-8111-111111111111",
        userId: "22222222-2222-4222-8222-222222222222",
        mosqueId: "33333333-3333-4333-8333-333333333333",
        category: "VERIFICATION",
        channel: "BOTH",
        stateCode: "TERVERIFIKASI",
        title: "Masjid Terverifikasi",
        message: "Data Masjid Al-Falah telah disetujui.",
        isRead: true,
        readAt: new Date("2026-12-01T08:15:00.000Z"),
        waStatus: "SENT",
        waMessageId: "wamid.HBgNNjI4MTIz",
        waError: null,
        metadata: {
            mosqueName: "Masjid Al-Falah",
            verificationStatus: "TERVERIFIKASI",
        },
        deletedAt: null,
        createdAt,
        updatedAt,
        ...overrides,
    });
}

describe("NotificationMapper", () => {
    it("memetakan NotificationEntity ke NotificationResponseDTO dengan tanggal ISO-8601", () => {
        // Arrange
        const entity = createEntity();

        // Act
        const dto = toNotificationResponseDTO(entity);

        // Assert
        expect(dto).toEqual({
            id: "11111111-1111-4111-8111-111111111111",
            userId: "22222222-2222-4222-8222-222222222222",
            roleTarget: null,
            mosqueId: "33333333-3333-4333-8333-333333333333",
            referenceId: null,
            category: "VERIFICATION",
            type: "verifikasi",
            channel: "BOTH",
            stateCode: "TERVERIFIKASI",
            title: "Masjid Terverifikasi",
            message: "Data Masjid Al-Falah telah disetujui.",
            isRead: true,
            readAt: "2026-12-01T08:15:00.000Z",
            waStatus: "SENT",
            waMessageId: "wamid.HBgNNjI4MTIz",
            waError: null,
            waAttempts: 0,
            waNextRetryAt: null,
            metadata: {
                mosqueName: "Masjid Al-Falah",
                verificationStatus: "TERVERIFIKASI",
            },
            createdAt: "2026-12-01T08:00:00.000Z",
            updatedAt: "2026-12-01T08:30:00.000Z",
        });
    });

    it("mempertahankan nilai null untuk field opsional seperti readAt, mosqueId, dan metadata", () => {
        // Arrange
        const entity = createEntity({
            mosqueId: null,
            isRead: false,
            readAt: null,
            waStatus: "PENDING",
            waMessageId: null,
            waError: null,
            metadata: null,
        });

        // Act
        const dto = toNotificationResponseDTO(entity);

        // Assert
        expect(dto.mosqueId).toBeNull();
        expect(dto.readAt).toBeNull();
        expect(dto.waMessageId).toBeNull();
        expect(dto.metadata).toBeNull();
    });

    it("memetakan hasil pagination dan menghitung totalPages dengan benar", () => {
        // Arrange
        const entities = [
            createEntity({ id: "11111111-1111-4111-8111-111111111111" }),
            createEntity({ id: "44444444-4444-4444-8444-444444444444", isRead: false, readAt: null }),
        ];

        // Act
        const paginated = toPaginatedNotificationsResponseDTO({
            items: entities,
            total: 25,
            unreadCount: 7,
            page: 1,
            limit: 10,
        });

        // Assert
        expect(paginated.items).toHaveLength(2);
        expect(paginated.total).toBe(25);
        expect(paginated.unreadCount).toBe(7);
        expect(paginated.page).toBe(1);
        expect(paginated.limit).toBe(10);
        expect(paginated.totalPages).toBe(3);
    });

    it("mengembalikan totalPages 0 ketika total 0 atau limit 0", () => {
        // Arrange & Act
        const emptyResult = toPaginatedNotificationsResponseDTO({
            items: [],
            total: 0,
            unreadCount: 0,
            page: 1,
            limit: 10,
        });
        const zeroLimitResult = toPaginatedNotificationsResponseDTO({
            items: [],
            total: 10,
            unreadCount: 2,
            page: 1,
            limit: 0,
        });

        // Assert
        expect(emptyResult.totalPages).toBe(0);
        expect(zeroLimitResult.totalPages).toBe(0);
    });
});