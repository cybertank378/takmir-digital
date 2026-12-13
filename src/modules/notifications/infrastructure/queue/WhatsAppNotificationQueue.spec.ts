import { describe, expect, it, vi } from "vitest";
import { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";
import type {
    NotificationRepositoryPort,
    WhatsAppGatewayPort,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { WhatsAppNotificationQueue } from "@/modules/notifications/infrastructure/queue/WhatsAppNotificationQueue";

function createMockRepository(): NotificationRepositoryPort {
    return {
        create: vi.fn(),
        findById: vi.fn(),
        paginate: vi.fn(),
        update: vi.fn(async (id, data) => {
            const now = new Date("2026-12-13T12:00:00.000Z");
            return new NotificationEntity({
                id,
                userId: "user-1",
                mosqueId: null,
                category: "VERIFICATION",
                channel: "BOTH",
                stateCode: "DIAJUKAN",
                title: "Judul",
                message: "Pesan",
                isRead: false,
                readAt: null,
                waStatus: data.waStatus ?? "PENDING",
                waMessageId: data.waMessageId ?? null,
                waError: data.waError ?? null,
                waAttempts: data.waAttempts ?? 0,
                waNextRetryAt: data.waNextRetryAt ?? null,
                metadata: null,
                deletedAt: null,
                createdAt: now,
                updatedAt: now,
            });
        }),
        markAllAsRead: vi.fn(),
        softDelete: vi.fn(),
        restore: vi.fn(),
        findRecipientsByRoles: vi.fn(),
        findRecipientsByIds: vi.fn(),
        findPendingWhatsAppDeliveries: vi.fn(async () => []),
    };
}

describe("WhatsAppNotificationQueue", () => {
    it("menjadwalkan pengiriman WAHA secara asinkron non-blocking dan memperbarui status menjadi SENT", async () => {
        const repo = createMockRepository();
        const gateway: WhatsAppGatewayPort = {
            sendTextMessage: vi.fn().mockResolvedValue({
                ok: true,
                messageId: "waha_msg_001",
            }),
        };
        const scheduledTasks: Array<() => Promise<void>> = [];
        const sleepFn = vi.fn(async () => {});

        const queue = new WhatsAppNotificationQueue(repo, gateway, {
            delayMs: 1_500,
            maxAttempts: 3,
            retryBaseDelayMs: 5_000,
            sleepFn,
            scheduleBackgroundFn: (task) => {
                scheduledTasks.push(task);
            },
            enableInProcessRetryTimers: false,
        });

        queue.enqueue([
            { notificationId: "notif-1", to: "6281234567890", body: "Pesan 1" },
            { notificationId: "notif-2", to: "6281298765432", body: "Pesan 2" },
        ]);

        // Belum dipanggil sinkron saat enqueue()
        expect(gateway.sendTextMessage).not.toHaveBeenCalled();
        expect(scheduledTasks).toHaveLength(1);
        expect(queue.getStats().queuedCount).toBe(2);

        // Jalankan background task
        await scheduledTasks[0]?.();

        expect(gateway.sendTextMessage).toHaveBeenCalledTimes(2);
        expect(sleepFn).toHaveBeenCalledTimes(1);
        expect(sleepFn).toHaveBeenCalledWith(1_500);
        expect(repo.update).toHaveBeenCalledWith("notif-1", {
            waStatus: "SENT",
            waMessageId: "waha_msg_001",
            waError: null,
            waAttempts: 1,
            waNextRetryAt: null,
        });
        expect(repo.update).toHaveBeenCalledWith("notif-2", {
            waStatus: "SENT",
            waMessageId: "waha_msg_001",
            waError: null,
            waAttempts: 1,
            waNextRetryAt: null,
        });
    });

    it("menjadwalkan retry exponential backoff saat WAHA gagal sementara lalu menandai FAILED setelah maxAttempts", async () => {
        const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
        const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
        const fixedNow = new Date("2026-12-13T12:00:00.000Z");
        const repo = createMockRepository();
        const gateway: WhatsAppGatewayPort = {
            sendTextMessage: vi.fn().mockResolvedValue({
                ok: false,
                error: "WAHA session disconnected",
            }),
        };

        const queue = new WhatsAppNotificationQueue(repo, gateway, {
            delayMs: 0,
            maxAttempts: 2,
            retryBaseDelayMs: 5_000,
            nowFn: () => fixedNow,
            scheduleBackgroundFn: () => {},
            enableInProcessRetryTimers: false,
        });

        // Percobaan 1 (attempt 0 -> 1 < maxAttempts 2 => PENDING + waNextRetryAt +5s)
        queue.enqueue([{ notificationId: "notif-retry", to: "628120000001", body: "Halo" }]);
        const firstDrain = await queue.processMemoryQueue();

        expect(firstDrain.retriedCount).toBe(1);
        expect(firstDrain.failedCount).toBe(0);
        expect(repo.update).toHaveBeenCalledWith("notif-retry", {
            waStatus: "PENDING",
            waMessageId: null,
            waError: "WAHA session disconnected",
            waAttempts: 1,
            waNextRetryAt: new Date("2026-12-13T12:00:05.000Z"),
        });

        // Percobaan 2 (attempt 1 -> 2 === maxAttempts 2 => FAILED permanen)
        queue.enqueue([
            {
                notificationId: "notif-retry",
                to: "628120000001",
                body: "Halo",
                attempt: 1,
            },
        ]);
        const secondDrain = await queue.processMemoryQueue();

        expect(secondDrain.failedCount).toBe(1);
        expect(repo.update).toHaveBeenLastCalledWith("notif-retry", {
            waStatus: "FAILED",
            waMessageId: null,
            waError: "WAHA session disconnected",
            waAttempts: 2,
            waNextRetryAt: null,
        });

        warnSpy.mockRestore();
        errSpy.mockRestore();
    });

    it("drainDueJobs() memulihkan antrean PENDING dari database dan melewati nomor kosong sebagai SKIPPED", async () => {
        const findPendingWhatsAppDeliveries = vi.fn(async () => [
            {
                notificationId: "notif-db-1",
                userId: "user-1",
                recipientName: "Admin LTMNU",
                recipientPhone: "0812-3456-7890",
                title: "Pengajuan Baru",
                message: "Ada pengajuan verifikasi baru.",
                waAttempts: 1,
            },
            {
                notificationId: "notif-db-2",
                userId: "user-2",
                recipientName: "User Tanpa HP",
                recipientPhone: null,
                title: "Pengajuan Baru",
                message: "Ada pengajuan verifikasi baru.",
                waAttempts: 0,
            },
        ]);
        const repo: NotificationRepositoryPort = {
            ...createMockRepository(),
            findPendingWhatsAppDeliveries,
        };

        const gateway: WhatsAppGatewayPort = {
            sendTextMessage: vi.fn().mockResolvedValue({
                ok: true,
                messageId: "waha_recovered_1",
            }),
        };

        const queue = new WhatsAppNotificationQueue(repo, gateway, {
            delayMs: 0,
            maxAttempts: 3,
            enableInProcessRetryTimers: false,
        });

        const summary = await queue.drainDueJobs(20);

        expect(summary).toEqual({
            processedCount: 2,
            sentCount: 1,
            retriedCount: 0,
            failedCount: 0,
            skippedCount: 1,
            remainingQueuedCount: 0,
        });
        expect(gateway.sendTextMessage).toHaveBeenCalledWith({
            to: "6281234567890",
            body: "*Pengajuan Baru*\n\nAssalamu'alaikum Admin LTMNU,\nAda pengajuan verifikasi baru.",
        });
        expect(repo.update).toHaveBeenCalledWith("notif-db-2", {
            waStatus: "SKIPPED",
            waMessageId: null,
            waError: "Nomor WhatsApp tidak valid atau belum terdaftar.",
            waNextRetryAt: null,
        });
    });
});
