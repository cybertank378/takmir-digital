import { describe, expect, it, vi } from "vitest";
import { SendWorkflowStatusBlastUseCase } from "@/modules/notifications/application/usecases/SendWorkflowStatusBlastUseCase";
import type { CreateNotificationRequestDTO } from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";
import type {
    NotificationRepositoryPort,
    WhatsAppGatewayPort,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";

function createMockRepository(): NotificationRepositoryPort {
    let seq = 0;
    return {
        create: vi.fn(async (data: CreateNotificationRequestDTO) => {
            seq += 1;
            const now = new Date("2026-12-11T12:00:00.000Z");
            return new NotificationEntity({
                id: `notif-${seq}`,
                userId: data.userId,
                mosqueId: data.mosqueId ?? null,
                category: data.category,
                channel: data.channel,
                stateCode: data.stateCode,
                title: data.title,
                message: data.message,
                isRead: false,
                readAt: null,
                waStatus: data.waStatus ?? "PENDING",
                waMessageId: null,
                waError: null,
                metadata: data.metadata ?? null,
                deletedAt: null,
                createdAt: now,
                updatedAt: now,
            });
        }),
        findById: vi.fn(),
        paginate: vi.fn(),
        update: vi.fn(async (id, data) => {
            const now = new Date("2026-12-11T12:01:00.000Z");
            return new NotificationEntity({
                id,
                userId: "user-1",
                mosqueId: null,
                category: "VERIFICATION",
                channel: "BOTH",
                stateCode: "TERVERIFIKASI",
                title: "Title",
                message: "Message",
                isRead: data.isRead ?? false,
                readAt: data.readAt ?? null,
                waStatus: data.waStatus ?? "PENDING",
                waMessageId: data.waMessageId ?? null,
                waError: data.waError ?? null,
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
    };
}

function createMockGateway(): WhatsAppGatewayPort {
    return {
        sendTextMessage: vi.fn(),
    };
}

describe("SendWorkflowStatusBlastUseCase", () => {
    it("menolak eksekusi dengan error FORBIDDEN jika actorRole adalah PENGURUS_MASJID", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const useCase = new SendWorkflowStatusBlastUseCase(repo, gateway);

        // Act
        const result = await useCase.execute({
            actorId: "user-pengurus",
            actorRole: "PENGURUS_MASJID",
            category: "VERIFICATION",
            channel: "BOTH",
            verificationStatus: "TERVERIFIKASI",
        });

        // Assert
        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.error.code).toBe("FORBIDDEN");
        }
        expect(repo.findRecipientsByRoles).not.toHaveBeenCalled();
        expect(gateway.sendTextMessage).not.toHaveBeenCalled();
    });

    it("membuat notifikasi in-app dan mengirim WA untuk channel BOTH dengan hasil campuran SENT, FAILED, dan SKIPPED", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();

        vi.mocked(repo.findRecipientsByRoles).mockResolvedValue([
            {
                id: "u-1",
                name: "Ahmad",
                phone: "0812-3456-7890",
                role: "PENGURUS_MASJID",
            },
            {
                id: "u-2",
                name: "Budi",
                phone: "+62 813-9876-5432",
                role: "PENGURUS_MASJID",
            },
            { id: "u-3", name: "Citra", phone: null, role: "PENGURUS_MASJID" },
        ]);

        vi.mocked(gateway.sendTextMessage)
            .mockResolvedValueOnce({ ok: true, messageId: "wamid.111" })
            .mockResolvedValueOnce({ ok: false, error: "Meta API timeout" });

        const useCase = new SendWorkflowStatusBlastUseCase(repo, gateway);

        // Act
        const result = await useCase.execute({
            actorId: "admin-1",
            actorRole: "ADMIN_LTMNU",
            category: "VERIFICATION",
            channel: "BOTH",
            mosqueId: "mosque-1",
            mosqueName: "Masjid Al-Ikhlas",
            ltmnuCode: "LTMNU-001",
            verificationStatus: "TERVERIFIKASI",
            notes: "Dokumen lengkap.",
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.stateCode).toBe("TERVERIFIKASI");
            expect(result.value.totalRecipients).toBe(3);
            expect(result.value.inAppCreatedCount).toBe(3);
            expect(result.value.waSentCount).toBe(1);
            expect(result.value.waFailedCount).toBe(1);
            expect(result.value.waSkippedCount).toBe(1);
            expect(result.value.deliveries[0]?.waMessageId).toBe("wamid.111");
            expect(result.value.deliveries[1]?.waError).toBe("Meta API timeout");
            expect(result.value.deliveries[2]?.waStatus).toBe("SKIPPED");
        }

        expect(gateway.sendTextMessage).toHaveBeenCalledTimes(2);
        expect(gateway.sendTextMessage).toHaveBeenNthCalledWith(
            1,
            expect.objectContaining({ to: "6281234567890" }),
        );
        expect(repo.update).toHaveBeenCalledTimes(3);
    });

    it("melewati pengiriman WA saat channel adalah IN_APP namun tetap membuat notifikasi dashboard", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const mockSleep = vi.fn().mockResolvedValue(undefined);

        vi.mocked(repo.findRecipientsByRoles).mockResolvedValue([
            {
                id: "u-1",
                name: "Ahmad",
                phone: "081234567890",
                role: "PENGURUS_MASJID",
            },
            {
                id: "u-2",
                name: "Budi",
                phone: "081298765432",
                role: "ADMIN_LTMNU",
            },
        ]);

        const useCase = new SendWorkflowStatusBlastUseCase(repo, gateway, {
            delayMs: 1500,
            sleepFn: mockSleep,
        });

        // Act
        const result = await useCase.execute({
            actorId: "super-1",
            actorRole: "SUPER_ADMIN",
            category: "PUBLICATION",
            channel: "IN_APP",
            publicationStatus: "DISETUJUI",
            targetRoles: ["PENGURUS_MASJID", "ADMIN_LTMNU"],
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.inAppCreatedCount).toBe(2);
            expect(result.value.waSentCount).toBe(0);
            expect(result.value.waSkippedCount).toBe(2);
        }
        expect(gateway.sendTextMessage).not.toHaveBeenCalled();
        expect(mockSleep).not.toHaveBeenCalled();
        expect(repo.update).not.toHaveBeenCalled();
    });

    it("menerapkan jeda delayMs hanya di antara pengiriman WA yang valid tanpa menunggu penerima yang dilewati", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const mockSleep = vi.fn().mockResolvedValue(undefined);

        vi.mocked(repo.findRecipientsByRoles).mockResolvedValue([
            {
                id: "u-1",
                name: "Ahmad",
                phone: "081234567890",
                role: "PENGURUS_MASJID",
            },
            {
                id: "u-skip",
                name: "Tanpa Nomor",
                phone: null,
                role: "PENGURUS_MASJID",
            },
            {
                id: "u-2",
                name: "Budi",
                phone: "081398765432",
                role: "PENGURUS_MASJID",
            },
            {
                id: "u-3",
                name: "Chandra",
                phone: "081411112222",
                role: "PENGURUS_MASJID",
            },
        ]);

        vi.mocked(gateway.sendTextMessage).mockResolvedValue({
            ok: true,
            messageId: "waha.msg.ok",
        });

        const useCase = new SendWorkflowStatusBlastUseCase(repo, gateway, {
            delayMs: 1500,
            sleepFn: mockSleep,
        });

        // Act
        const result = await useCase.execute({
            actorId: "admin-1",
            actorRole: "ADMIN_LTMNU",
            category: "VERIFICATION",
            channel: "BOTH",
            mosqueId: "mosque-1",
            verificationStatus: "TERVERIFIKASI",
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.waSentCount).toBe(3);
            expect(result.value.waSkippedCount).toBe(1);
        }
        // 3 pengiriman WA valid -> 2 jeda (sebelum penerima WA ke-2 dan ke-3)
        expect(gateway.sendTextMessage).toHaveBeenCalledTimes(3);
        expect(mockSleep).toHaveBeenCalledTimes(2);
        expect(mockSleep).toHaveBeenNthCalledWith(1, 1500);
        expect(mockSleep).toHaveBeenNthCalledWith(2, 1500);
    });

    it("tidak memanggil sleepFn ketika delayMs bernilai 0", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const mockSleep = vi.fn().mockResolvedValue(undefined);

        vi.mocked(repo.findRecipientsByRoles).mockResolvedValue([
            {
                id: "u-1",
                name: "Ahmad",
                phone: "081234567890",
                role: "PENGURUS_MASJID",
            },
            {
                id: "u-2",
                name: "Budi",
                phone: "081398765432",
                role: "PENGURUS_MASJID",
            },
        ]);
        vi.mocked(gateway.sendTextMessage).mockResolvedValue({
            ok: true,
            messageId: "wamid.fast",
        });

        const useCase = new SendWorkflowStatusBlastUseCase(repo, gateway, {
            delayMs: 0,
            sleepFn: mockSleep,
        });

        // Act
        await useCase.execute({
            actorId: "admin-1",
            actorRole: "ADMIN_LTMNU",
            category: "VERIFICATION",
            channel: "BOTH",
            verificationStatus: "TERVERIFIKASI",
        });

        // Assert
        expect(gateway.sendTextMessage).toHaveBeenCalledTimes(2);
        expect(mockSleep).not.toHaveBeenCalled();
    });

    it("mengambil penerima spesifik berdasarkan targetUserIds tanpa broadcast ke seluruh role", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();

        vi.mocked(repo.findRecipientsByIds).mockResolvedValue([
            {
                id: "user-reg-1",
                name: "Calon Takmir",
                phone: "081234567890",
                role: "PENGURUS_MASJID",
            },
        ]);
        vi.mocked(gateway.sendTextMessage).mockResolvedValue({
            ok: true,
            messageId: "wamid.reg-1",
        });

        const useCase = new SendWorkflowStatusBlastUseCase(repo, gateway);

        // Act
        const result = await useCase.execute({
            actorId: "admin-1",
            actorRole: "ADMIN_LTMNU",
            category: "ACCOUNT",
            channel: "BOTH",
            accountStatus: "AKTIF",
            targetUserIds: ["user-reg-1"],
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.totalRecipients).toBe(1);
            expect(result.value.waSentCount).toBe(1);
        }
        expect(repo.findRecipientsByIds).toHaveBeenCalledWith(["user-reg-1"]);
        expect(repo.findRecipientsByRoles).not.toHaveBeenCalled();
    });

    it("mengizinkan eksekusi oleh PENGURUS_MASJID ketika isSystemDispatch bernilai true", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();

        vi.mocked(repo.findRecipientsByRoles).mockResolvedValue([
            {
                id: "admin-1",
                name: "Admin LTMNU",
                phone: "081234567890",
                role: "ADMIN_LTMNU",
            },
        ]);
        vi.mocked(gateway.sendTextMessage).mockResolvedValue({
            ok: true,
            messageId: "wamid.sys-1",
        });

        const useCase = new SendWorkflowStatusBlastUseCase(repo, gateway);

        // Act
        const result = await useCase.execute({
            actorId: "user-pengurus",
            actorRole: "PENGURUS_MASJID",
            category: "VERIFICATION",
            channel: "BOTH",
            mosqueId: "mosque-1",
            verificationStatus: "DIAJUKAN",
            targetRoles: ["ADMIN_LTMNU", "SUPER_ADMIN"],
            isSystemDispatch: true,
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.inAppCreatedCount).toBe(1);
            expect(result.value.waSentCount).toBe(1);
        }
    });

    it("menggunakan WhatsAppQueuePort secara non-blocking saat whatsAppQueue disuntikkan (menyimpan DB lebih dulu lalu enqueue WAHA)", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const whatsAppQueue = {
            enqueue: vi.fn(),
            drainDueJobs: vi.fn(),
            getStats: vi.fn(),
        };

        vi.mocked(repo.findRecipientsByRoles).mockResolvedValue([
            {
                id: "admin-1",
                name: "Admin LTMNU",
                phone: "0812-3456-7890",
                role: "ADMIN_LTMNU",
            },
            {
                id: "admin-2",
                name: "Admin Tanpa Nomor",
                phone: null,
                role: "ADMIN_LTMNU",
            },
        ]);

        const useCase = new SendWorkflowStatusBlastUseCase(repo, gateway, {
            whatsAppQueue,
        });

        // Act
        const result = await useCase.execute({
            actorId: "pm-1",
            actorRole: "PENGURUS_MASJID",
            category: "VERIFICATION",
            channel: "BOTH",
            roleTarget: "ADMIN_LTMNU",
            mosqueId: "mosque-1",
            referenceId: "ref-123",
            mosqueName: "Masjid Al-Fattah",
            verificationStatus: "DIAJUKAN",
            targetRoles: ["ADMIN_LTMNU"],
            customTitle: "[Verifikasi Masjid] Ada Pengajuan Baru - Masjid Al-Fattah",
            customMessage: "Ada pengajuan verifikasi baru.",
            isSystemDispatch: true,
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.inAppCreatedCount).toBe(2);
            expect(result.value.waQueuedCount).toBe(1);
            expect(result.value.waSkippedCount).toBe(1);
            expect(result.value.waSentCount).toBe(0);
        }
        expect(gateway.sendTextMessage).not.toHaveBeenCalled();
        expect(whatsAppQueue.enqueue).toHaveBeenCalledTimes(1);
        expect(whatsAppQueue.enqueue).toHaveBeenCalledWith([
            expect.objectContaining({
                notificationId: "notif-1",
                to: "6281234567890",
                attempt: 0,
            }),
        ]);
        expect(repo.create).toHaveBeenCalledWith(
            expect.objectContaining({
                roleTarget: "ADMIN_LTMNU",
                referenceId: "ref-123",
                waStatus: "PENDING",
            }),
        );
    });
});