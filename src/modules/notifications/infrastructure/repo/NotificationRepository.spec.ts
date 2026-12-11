import { describe, expect, it } from "vitest";
import { NotificationQueryBuilder } from "@/modules/notifications/domain/builders/NotificationQueryBuilder";
import { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";
import { NotificationCode } from "@/modules/notifications/domain/value-objects/NotificationCode";
import { NotificationRepository } from "@/modules/notifications/infrastructure/repo/NotificationRepository";

function buildEntity(id: string, title: string, eventType: "NEW_REGISTRATION" | "SUBMISSION_CHANGED" | "APPROVAL_CHANGED") {
    const now = new Date("2026-12-10T10:00:00.000Z");
    return new NotificationEntity({
        id,
        code: NotificationCode.create(),
        eventType,
        channel: "WHATSAPP_WEBSOCKET",
        status: "SENT_VIA_WS",
        targetRoles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
        title,
        message: `Pesan untuk ${title}`,
        metadata: {
            actor: { id: "u-1", name: "Admin LTMNU", role: "ADMIN_LTMNU" },
            target: {
                kind: "REGISTRATION",
                id: "m-1",
                mosqueId: "m-1",
                name: "Masjid Al Fattah",
            },
            deliveries: [],
            wsEventName: "notification:whatsapp:dispatch",
        },
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
    });
}

describe("NotificationRepository", () => {
    it("menyimpan, mengambil detail, memperbarui, soft delete, dan memulihkan notifikasi", async () => {
        // Arrange
        const repo = new NotificationRepository();
        const entity = buildEntity("notif-1", "Pendaftaran Baru", "NEW_REGISTRATION");

        // Act
        await repo.save(entity);
        const found = await repo.findById("notif-1");
        const updated = await repo.update("notif-1", { status: "PARTIAL_FAILED" });
        const deleted = await repo.softDelete("notif-1");
        const hiddenAfterDelete = await repo.findById("notif-1");
        const restored = await repo.restore("notif-1");
        const foundAfterRestore = await repo.findById("notif-1");

        // Assert
        expect(found?.id).toBe("notif-1");
        expect(updated?.status).toBe("PARTIAL_FAILED");
        expect(deleted).toBe(true);
        expect(hiddenAfterDelete).toBeNull();
        expect(restored).toBe(true);
        expect(foundAfterRestore?.id).toBe("notif-1");
    });

    it("memfilter dan memaginasi data sesuai query", async () => {
        // Arrange
        const repo = new NotificationRepository();
        await repo.save(buildEntity("n-1", "Pendaftaran Masjid", "NEW_REGISTRATION"));
        await repo.save(buildEntity("n-2", "Persetujuan Verifikasi", "APPROVAL_CHANGED"));
        const query = new NotificationQueryBuilder()
            .withPagination(1, 10)
            .withFilter({ eventType: "APPROVAL_CHANGED", mosqueId: "m-1" })
            .build();

        // Act
        const result = await repo.paginate(query);

        // Assert
        expect(result.total).toBe(1);
        expect(result.items[0]?.id).toBe("n-2");
    });
});