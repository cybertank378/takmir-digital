import { describe, expect, it } from "vitest";
import {
    NotificationEntity,
    type NotificationEntityProps,
} from "@/modules/notifications/domain/entities/NotificationEntity";

function createBaseProps(
    overrides: Partial<NotificationEntityProps> = {},
): NotificationEntityProps {
    const baseDate = new Date("2026-12-01T08:00:00.000Z");
    return {
        id: "11111111-1111-4111-8111-111111111111",
        userId: "22222222-2222-4222-8222-222222222222",
        mosqueId: "33333333-3333-4333-8333-333333333333",
        category: "VERIFICATION",
        channel: "BOTH",
        stateCode: "DIAJUKAN",
        title: "Pengajuan Verifikasi Masjid",
        message: "Masjid Al-Ikhlas telah mengajukan verifikasi data.",
        isRead: false,
        readAt: null,
        waStatus: "PENDING",
        waMessageId: null,
        waError: null,
        metadata: {
            mosqueName: "Masjid Al-Ikhlas",
            verificationStatus: "DIAJUKAN",
        },
        deletedAt: null,
        createdAt: baseDate,
        updatedAt: baseDate,
        ...overrides,
    };
}

describe("NotificationEntity", () => {
    it("mengidentifikasi notifikasi yang belum dibaca dan belum dihapus sebagai unread", () => {
        // Arrange
        const entity = new NotificationEntity(createBaseProps());

        // Act
        const unread = entity.isUnread;
        const deleted = entity.isDeleted;

        // Assert
        expect(entity.id).toBe("11111111-1111-4111-8111-111111111111");
        expect(unread).toBe(true);
        expect(deleted).toBe(false);
    });

    it("menandai notifikasi sebagai sudah dibaca secara immutable dan mengembalikan instance sama jika sudah dibaca", () => {
        // Arrange
        const entity = new NotificationEntity(createBaseProps());
        const readTime = new Date("2026-12-01T09:00:00.000Z");

        // Act
        const readEntity = entity.markAsRead(readTime);
        const readAgain = readEntity.markAsRead(new Date("2026-12-01T10:00:00.000Z"));

        // Assert
        expect(entity.props.isRead).toBe(false);
        expect(readEntity.props.isRead).toBe(true);
        expect(readEntity.props.readAt).toEqual(readTime);
        expect(readEntity.isUnread).toBe(false);
        expect(readAgain).toBe(readEntity);
    });

    it("memperbarui status pengiriman WhatsApp menjadi SENT, FAILED, dan SKIPPED", () => {
        // Arrange
        const entity = new NotificationEntity(createBaseProps());
        const sentAt = new Date("2026-12-01T08:05:00.000Z");
        const failedAt = new Date("2026-12-01T08:06:00.000Z");
        const skippedAt = new Date("2026-12-01T08:07:00.000Z");

        // Act
        const sentEntity = entity.markWhatsAppSent("wamid.HBgNNjI4MTIz", sentAt);
        const failedEntity = entity.markWhatsAppFailed("Rate limit exceeded", failedAt);
        const skippedEntity = entity.markWhatsAppSkipped("Nomor WhatsApp tidak valid", skippedAt);

        // Assert
        expect(sentEntity.props.waStatus).toBe("SENT");
        expect(sentEntity.props.waMessageId).toBe("wamid.HBgNNjI4MTIz");
        expect(sentEntity.props.waError).toBeNull();

        expect(failedEntity.props.waStatus).toBe("FAILED");
        expect(failedEntity.props.waError).toBe("Rate limit exceeded");

        expect(skippedEntity.props.waStatus).toBe("SKIPPED");
        expect(skippedEntity.props.waMessageId).toBeNull();
        expect(skippedEntity.props.waError).toBe("Nomor WhatsApp tidak valid");
    });

    it("mendukung softDelete dan restore secara immutable", () => {
        // Arrange
        const entity = new NotificationEntity(createBaseProps());
        const deleteTime = new Date("2026-12-01T11:00:00.000Z");
        const restoreTime = new Date("2026-12-01T12:00:00.000Z");

        // Act
        const deletedEntity = entity.softDelete(deleteTime);
        const deletedAgain = deletedEntity.softDelete(restoreTime);
        const restoredEntity = deletedEntity.restore(restoreTime);
        const restoredAgain = restoredEntity.restore(restoreTime);

        // Assert
        expect(deletedEntity.isDeleted).toBe(true);
        expect(deletedEntity.isUnread).toBe(false);
        expect(deletedEntity.props.deletedAt).toEqual(deleteTime);
        expect(deletedAgain).toBe(deletedEntity);

        expect(restoredEntity.isDeleted).toBe(false);
        expect(restoredEntity.isUnread).toBe(true);
        expect(restoredEntity.props.deletedAt).toBeNull();
        expect(restoredAgain).toBe(restoredEntity);
    });
});