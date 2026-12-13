import { describe, expect, it, vi } from "vitest";
import { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import type { CreateNotificationRequestDTO } from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import {
    NotificationEntity,
    type NotificationEntityProps,
} from "@/modules/notifications/domain/entities/NotificationEntity";
import type {
    NotificationRepositoryPort,
    WhatsAppGatewayPort,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";

function createNotificationEntity(
    overrides: Partial<NotificationEntityProps> = {},
): NotificationEntity {
    const baseDate = new Date("2026-12-11T14:00:00.000Z");
    return new NotificationEntity({
        id: "11111111-1111-4111-8111-111111111111",
        userId: "22222222-2222-4222-8222-222222222222",
        mosqueId: "33333333-3333-4333-8333-333333333333",
        category: "VERIFICATION",
        channel: "BOTH",
        stateCode: "TERVERIFIKASI",
        title: "Masjid Terverifikasi",
        message: "Data masjid telah diverifikasi oleh Admin LTMNU.",
        isRead: false,
        readAt: null,
        waStatus: "PENDING",
        waMessageId: null,
        waError: null,
        metadata: {
            mosqueName: "Masjid Al-Falah",
            verificationStatus: "TERVERIFIKASI",
        },
        deletedAt: null,
        createdAt: baseDate,
        updatedAt: baseDate,
        ...overrides,
    });
}

function createMockRepository(): NotificationRepositoryPort {
    return {
        create: vi.fn(async (data: CreateNotificationRequestDTO) =>
            createNotificationEntity({
                userId: data.userId,
                mosqueId: data.mosqueId ?? null,
                category: data.category,
                channel: data.channel,
                stateCode: data.stateCode,
                title: data.title,
                message: data.message,
                waStatus: data.waStatus ?? "PENDING",
                metadata: data.metadata ?? null,
            }),
        ),
        findById: vi.fn(),
        paginate: vi.fn(),
        update: vi.fn(),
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

describe("NotificationService", () => {
    it("mengorkestrasi pembuatan notifikasi baru melalui create()", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const service = new NotificationService(repo, gateway);

        // Act
        const result = await service.create({
            userId: "22222222-2222-4222-8222-222222222222",
            mosqueId: "33333333-3333-4333-8333-333333333333",
            category: "VERIFICATION",
            channel: "IN_APP",
            stateCode: "DIAJUKAN",
            title: "Pengajuan Baru",
            message: "Masjid mengajukan verifikasi.",
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.title).toBe("Pengajuan Baru");
            expect(result.value.waStatus).toBe("SKIPPED");
        }
        expect(repo.create).toHaveBeenCalledTimes(1);
    });

    it("mengambil detail notifikasi melalui getById() saat pemilik yang mengakses", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const entity = createNotificationEntity();
        vi.mocked(repo.findById).mockResolvedValue(entity);
        const service = new NotificationService(repo, gateway);

        // Act
        const result = await service.getById({
            id: entity.id,
            actorId: "22222222-2222-4222-8222-222222222222",
            actorRole: "PENGURUS_MASJID",
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.id).toBe(entity.id);
        }
    });

    it("membatasi filter userId pada paginate() ketika actorRole bukan SUPER_ADMIN", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const entity = createNotificationEntity();
        vi.mocked(repo.paginate).mockResolvedValue({
            items: [entity],
            total: 1,
            unreadCount: 1,
        });
        const service = new NotificationService(repo, gateway);

        // Act
        const result = await service.paginate({
            actorId: "22222222-2222-4222-8222-222222222222",
            actorRole: "PENGURUS_MASJID",
            query: {
                page: 1,
                limit: 10,
                filter: {
                    userId: "user-lain-999",
                    includeDeleted: true,
                },
            },
        });

        // Assert
        expect(result.ok).toBe(true);
        expect(repo.paginate).toHaveBeenCalledWith(
            expect.objectContaining({
                filter: expect.objectContaining({
                    userId: "22222222-2222-4222-8222-222222222222",
                    includeDeleted: false,
                }),
            }),
        );
    });

    it("memperbarui status baca melalui update() dan mengembalikan DTO terbaru", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const existing = createNotificationEntity({ isRead: false, readAt: null });
        const updated = createNotificationEntity({
            isRead: true,
            readAt: new Date("2026-12-11T14:10:00.000Z"),
        });
        vi.mocked(repo.findById).mockResolvedValue(existing);
        vi.mocked(repo.update).mockResolvedValue(updated);
        const service = new NotificationService(repo, gateway);

        // Act
        const result = await service.update({
            id: existing.id,
            actorId: existing.props.userId,
            actorRole: "PENGURUS_MASJID",
            data: { isRead: true },
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.isRead).toBe(true);
            expect(result.value.readAt).toBe("2026-12-11T14:10:00.000Z");
        }
    });

    it("menandai seluruh notifikasi sebagai dibaca via markAllAsRead() dan menolak actorId kosong", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        vi.mocked(repo.markAllAsRead).mockResolvedValue(5);
        const service = new NotificationService(repo, gateway);

        // Act
        const invalidResult = await service.markAllAsRead("   ");
        const validResult = await service.markAllAsRead("user-1");

        // Assert
        expect(invalidResult.ok).toBe(false);
        if (!invalidResult.ok) {
            expect(invalidResult.error.code).toBe("VALIDATION_ERROR");
        }
        expect(validResult.ok).toBe(true);
        if (validResult.ok) {
            expect(validResult.value.updatedCount).toBe(5);
        }
        expect(repo.markAllAsRead).toHaveBeenCalledWith("user-1");
    });

    it("melakukan softDelete melalui delete() dan memulihkannya melalui restore()", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const activeEntity = createNotificationEntity({ deletedAt: null });
        const deletedEntity = createNotificationEntity({
            deletedAt: new Date("2026-12-11T14:20:00.000Z"),
        });
        const restoredEntity = createNotificationEntity({ deletedAt: null });

        vi.mocked(repo.findById)
            .mockResolvedValueOnce(activeEntity)
            .mockResolvedValueOnce(deletedEntity);
        vi.mocked(repo.restore).mockResolvedValue(restoredEntity);

        const service = new NotificationService(repo, gateway);

        // Act
        const deleteResult = await service.delete({
            id: activeEntity.id,
            actorId: activeEntity.props.userId,
            actorRole: "PENGURUS_MASJID",
        });
        const restoreResult = await service.restore({
            id: activeEntity.id,
            actorId: activeEntity.props.userId,
            actorRole: "PENGURUS_MASJID",
        });

        // Assert
        expect(deleteResult).toEqual({
            ok: true,
            value: { id: activeEntity.id, deleted: true },
        });
        expect(repo.softDelete).toHaveBeenCalledWith(activeEntity.id);
        expect(restoreResult.ok).toBe(true);
        expect(repo.restore).toHaveBeenCalledWith(activeEntity.id);
    });

    it("mengorkestrasi pengiriman dual-channel melalui sendWorkflowStatusBlast()", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        vi.mocked(repo.findRecipientsByRoles).mockResolvedValue([
            {
                id: "u-pengurus-1",
                name: "Ust. Hasan",
                phone: "081234567890",
                role: "PENGURUS_MASJID",
            },
        ]);
        vi.mocked(gateway.sendTextMessage).mockResolvedValue({
            ok: true,
            messageId: "wamid.999",
        });
        vi.mocked(repo.update).mockResolvedValue(
            createNotificationEntity({
                waStatus: "SENT",
                waMessageId: "wamid.999",
            }),
        );

        const service = new NotificationService(repo, gateway);

        // Act
        const result = await service.sendWorkflowStatusBlast({
            actorId: "admin-ltmnu-1",
            actorRole: "ADMIN_LTMNU",
            category: "VERIFICATION",
            channel: "BOTH",
            mosqueId: "mosque-1",
            mosqueName: "Masjid Jami An-Nur",
            verificationStatus: "TERVERIFIKASI",
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.totalRecipients).toBe(1);
            expect(result.value.inAppCreatedCount).toBe(1);
            expect(result.value.waSentCount).toBe(1);
            expect(result.value.deliveries[0]?.waMessageId).toBe("wamid.999");
        }
    });

    it("meneruskan opsi blastOptions (delayMs dan sleepFn) ke SendWorkflowStatusBlastUseCase", async () => {
        // Arrange
        const repo = createMockRepository();
        const gateway = createMockGateway();
        const mockSleep = vi.fn().mockResolvedValue(undefined);

        vi.mocked(repo.findRecipientsByRoles).mockResolvedValue([
            {
                id: "u-1",
                name: "Ust. Hasan",
                phone: "081234567890",
                role: "PENGURUS_MASJID",
            },
            {
                id: "u-2",
                name: "Ust. Ahmad",
                phone: "081398765432",
                role: "PENGURUS_MASJID",
            },
        ]);
        vi.mocked(gateway.sendTextMessage).mockResolvedValue({
            ok: true,
            messageId: "waha.msg.1",
        });
        vi.mocked(repo.update).mockResolvedValue(
            createNotificationEntity({
                waStatus: "SENT",
                waMessageId: "waha.msg.1",
            }),
        );

        const service = new NotificationService(repo, gateway, {
            delayMs: 1500,
            sleepFn: mockSleep,
        });

        // Act
        const result = await service.sendWorkflowStatusBlast({
            actorId: "admin-ltmnu-1",
            actorRole: "ADMIN_LTMNU",
            category: "VERIFICATION",
            channel: "BOTH",
            mosqueId: "mosque-1",
            mosqueName: "Masjid Jami An-Nur",
            verificationStatus: "TERVERIFIKASI",
        });

        // Assert
        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.value.waSentCount).toBe(2);
        }
        expect(mockSleep).toHaveBeenCalledTimes(1);
        expect(mockSleep).toHaveBeenCalledWith(1500);
    });

    it("meneruskan targetUserIds dan isSystemDispatch ke SendWorkflowStatusBlastUseCase", async () => {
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
            messageId: "wamid.acc-1",
        });
        vi.mocked(repo.update).mockResolvedValue(
            createNotificationEntity({
                userId: "user-reg-1",
                category: "ACCOUNT",
                stateCode: "AKTIF",
                waStatus: "SENT",
                waMessageId: "wamid.acc-1",
            }),
        );

        const service = new NotificationService(repo, gateway);

        // Act
        const result = await service.sendWorkflowStatusBlast({
            actorId: "admin-ltmnu-1",
            actorRole: "ADMIN_LTMNU",
            category: "ACCOUNT",
            channel: "BOTH",
            accountStatus: "AKTIF",
            targetUserIds: ["user-reg-1"],
            isSystemDispatch: true,
        });

        // Assert
        expect(result.ok).toBe(true);
        expect(repo.findRecipientsByIds).toHaveBeenCalledWith(["user-reg-1"]);
        expect(repo.findRecipientsByRoles).not.toHaveBeenCalled();
    });
});