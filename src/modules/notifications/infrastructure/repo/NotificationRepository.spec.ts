import {
    type Notification as PrismaNotification,
    Prisma,
} from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    UserRole,
    VerificationStatus,
} from "@/libs/enums";
import { NotificationRepository } from "@/modules/notifications/infrastructure/repo/NotificationRepository";

const { mockPrisma } = vi.hoisted(() => ({
    mockPrisma: {
        notification: {
            create: vi.fn(),
            findUnique: vi.fn(),
            findMany: vi.fn(),
            count: vi.fn(),
            update: vi.fn(),
            updateMany: vi.fn(),
        },
        user: {
            findMany: vi.fn(),
        },
    },
}));

vi.mock("@/libs/prisma", () => ({
    prisma: mockPrisma,
}));

function createPrismaNotificationRecord(
    overrides: Partial<PrismaNotification> = {},
): PrismaNotification {
    const baseDate = new Date("2026-12-11T15:00:00.000Z");
    return {
        id: "11111111-1111-4111-8111-111111111111",
        userId: "22222222-2222-4222-8222-222222222222",
        roleTarget: UserRole.PENGURUS_MASJID,
        mosqueId: "33333333-3333-4333-8333-333333333333",
        referenceId: null,
        category: NotificationCategory.VERIFICATION,
        channel: NotificationChannel.BOTH,
        stateCode: "TERVERIFIKASI",
        title: "Masjid Terverifikasi",
        message: "Data Masjid Al-Falah telah terverifikasi.",
        isRead: false,
        readAt: null,
        waStatus: NotificationDeliveryStatus.PENDING,
        waMessageId: null,
        waError: null,
        waAttempts: 0,
        waNextRetryAt: null,
        metadata: {
            mosqueName: "Masjid Al-Falah",
            verificationStatus: VerificationStatus.TERVERIFIKASI,
        },
        deletedAt: null,
        createdAt: baseDate,
        updatedAt: baseDate,
        ...overrides,
    };
}

describe("NotificationRepository", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("menyimpan notifikasi baru ke Prisma dengan metadata JSON dan memetakannya ke NotificationEntity", async () => {
        // Arrange
        const record = createPrismaNotificationRecord();
        mockPrisma.notification.create.mockResolvedValue(record);
        const repository = new NotificationRepository();

        // Act
        const entity = await repository.create({
            userId: record.userId,
            mosqueId: record.mosqueId,
            category: NotificationCategory.VERIFICATION,
            channel: NotificationChannel.BOTH,
            stateCode: "TERVERIFIKASI",
            title: record.title,
            message: record.message,
            metadata: {
                mosqueName: "Masjid Al-Falah",
                verificationStatus: VerificationStatus.TERVERIFIKASI,
            },
        });

        // Assert
        expect(mockPrisma.notification.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                userId: record.userId,
                mosqueId: record.mosqueId,
                waStatus: NotificationDeliveryStatus.PENDING,
                metadata: {
                    mosqueName: "Masjid Al-Falah",
                    verificationStatus: VerificationStatus.TERVERIFIKASI,
                },
            }),
        });
        expect(entity.id).toBe(record.id);
        expect(entity.props.metadata?.mosqueName).toBe("Masjid Al-Falah");
    });

    it("menggunakan Prisma.JsonNull ketika metadata tidak disertakan saat create()", async () => {
        // Arrange
        const record = createPrismaNotificationRecord({ metadata: null });
        mockPrisma.notification.create.mockResolvedValue(record);
        const repository = new NotificationRepository();

        // Act
        const entity = await repository.create({
            userId: record.userId,
            category: NotificationCategory.SYSTEM,
            channel: NotificationChannel.IN_APP,
            stateCode: "SYSTEM_UPDATE",
            title: "Pembaruan Sistem",
            message: "Jadwal pemeliharaan sistem.",
            waStatus: NotificationDeliveryStatus.SKIPPED,
        });

        // Assert
        expect(mockPrisma.notification.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                mosqueId: null,
                waStatus: NotificationDeliveryStatus.SKIPPED,
                metadata: Prisma.JsonNull,
            }),
        });
        expect(entity.props.metadata).toBeNull();
    });

    it("mengembalikan NotificationEntity saat findById() menemukan data dan null jika tidak ada", async () => {
        // Arrange
        const record = createPrismaNotificationRecord();
        mockPrisma.notification.findUnique
            .mockResolvedValueOnce(record)
            .mockResolvedValueOnce(null);
        const repository = new NotificationRepository();

        // Act
        const found = await repository.findById(record.id);
        const missing = await repository.findById("non-existent-id");

        // Assert
        expect(found?.id).toBe(record.id);
        expect(missing).toBeNull();
    });

    it("melakukan pagination dengan filter aktif, pencarian, serta menghitung total dan unreadCount", async () => {
        // Arrange
        const record = createPrismaNotificationRecord();
        mockPrisma.notification.findMany.mockResolvedValue([record]);
        mockPrisma.notification.count
            .mockResolvedValueOnce(12)
            .mockResolvedValueOnce(4);
        const repository = new NotificationRepository();

        // Act
        const result = await repository.paginate({
            page: 2,
            limit: 5,
            filter: {
                userId: record.userId,
                category: NotificationCategory.VERIFICATION,
                isRead: false,
                search: "Al-Falah",
                includeDeleted: false,
            },
            include: {
                user: true,
                mosque: true,
            },
        });

        // Assert
        const expectedWhere = {
            deletedAt: null,
            userId: record.userId,
            category: NotificationCategory.VERIFICATION,
            isRead: false,
            OR: [
                { title: { contains: "Al-Falah", mode: "insensitive" } },
                { message: { contains: "Al-Falah", mode: "insensitive" } },
                { stateCode: { contains: "Al-Falah", mode: "insensitive" } },
            ],
        };

        expect(mockPrisma.notification.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining(expectedWhere),
                skip: 5,
                take: 5,
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            }),
        );
        expect(mockPrisma.notification.count).toHaveBeenNthCalledWith(1, {
            where: expectedWhere,
        });
        expect(mockPrisma.notification.count).toHaveBeenNthCalledWith(2, {
            where: {
                AND: [
                    expectedWhere,
                    {
                        isRead: false,
                        deletedAt: null,
                    },
                ],
            },
        });
        expect(result.items).toHaveLength(1);
        expect(result.total).toBe(12);
        expect(result.unreadCount).toBe(4);
    });

    it("memperbarui status baca dan pengiriman WhatsApp melalui update()", async () => {
        // Arrange
        const readAt = new Date("2026-12-11T15:30:00.000Z");
        const updatedRecord = createPrismaNotificationRecord({
            isRead: true,
            readAt,
            waStatus: NotificationDeliveryStatus.SENT,
            waMessageId: "wamid.12345",
            waError: null,
        });
        mockPrisma.notification.update.mockResolvedValue(updatedRecord);
        const repository = new NotificationRepository();

        // Act
        const updated = await repository.update(updatedRecord.id, {
            isRead: true,
            readAt,
            waStatus: NotificationDeliveryStatus.SENT,
            waMessageId: "wamid.12345",
            waError: null,
        });

        // Assert
        expect(mockPrisma.notification.update).toHaveBeenCalledWith({
            where: { id: updatedRecord.id },
            data: {
                isRead: true,
                readAt,
                waStatus: NotificationDeliveryStatus.SENT,
                waMessageId: "wamid.12345",
                waError: null,
            },
        });
        expect(updated.props.isRead).toBe(true);
        expect(updated.props.waStatus).toBe(NotificationDeliveryStatus.SENT);
        expect(updated.props.waMessageId).toBe("wamid.12345");
    });

    it("menandai seluruh notifikasi pengguna sebagai sudah dibaca via markAllAsRead()", async () => {
        // Arrange
        mockPrisma.notification.updateMany.mockResolvedValue({ count: 7 });
        const repository = new NotificationRepository();

        // Act
        const updatedCount = await repository.markAllAsRead("user-1");

        // Assert
        expect(mockPrisma.notification.updateMany).toHaveBeenCalledWith({
            where: {
                userId: "user-1",
                isRead: false,
                deletedAt: null,
            },
            data: {
                isRead: true,
                readAt: expect.any(Date),
            },
        });
        expect(updatedCount).toBe(7);
    });

    it("melakukan softDelete dan restore pada record notifikasi", async () => {
        // Arrange
        const record = createPrismaNotificationRecord({ deletedAt: null });
        mockPrisma.notification.update
            .mockResolvedValueOnce({ ...record, deletedAt: new Date() })
            .mockResolvedValueOnce(record);
        const repository = new NotificationRepository();

        // Act
        await repository.softDelete(record.id);
        const restored = await repository.restore(record.id);

        // Assert
        expect(mockPrisma.notification.update).toHaveBeenNthCalledWith(1, {
            where: { id: record.id },
            data: { deletedAt: expect.any(Date) },
        });
        expect(mockPrisma.notification.update).toHaveBeenNthCalledWith(2, {
            where: { id: record.id },
            data: { deletedAt: null },
        });
        expect(restored.isDeleted).toBe(false);
    });

    it("mencari penerima notifikasi berdasarkan role dan mosqueId melalui findRecipientsByRoles()", async () => {
        // Arrange
        mockPrisma.user.findMany.mockResolvedValue([
            {
                id: "u-1",
                name: "Ust. Fauzi",
                phone: "081234567890",
                role: UserRole.PENGURUS_MASJID,
            },
            {
                id: "u-2",
                name: "Admin LTMNU",
                phone: "081398765432",
                role: UserRole.ADMIN_LTMNU,
            },
        ]);
        const repository = new NotificationRepository();

        // Act
        const recipients = await repository.findRecipientsByRoles({
            roles: [UserRole.PENGURUS_MASJID, UserRole.ADMIN_LTMNU],
            mosqueId: "mosque-123",
        });

        // Assert
        expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
            where: {
                status: "AKTIF",
                OR: [
                    { role: { in: [UserRole.ADMIN_LTMNU] } },
                    { role: UserRole.PENGURUS_MASJID, mosqueId: "mosque-123" },
                ],
            },
            select: {
                id: true,
                name: true,
                phone: true,
                role: true,
            },
        });
        expect(recipients).toHaveLength(2);
        expect(recipients[0]?.name).toBe("Ust. Fauzi");
    });

    it("tidak mengirim ke PENGURUS_MASJID jika mosqueId tidak disediakan pada findRecipientsByRoles()", async () => {
        const repository = new NotificationRepository();

        const recipients = await repository.findRecipientsByRoles({
            roles: [UserRole.PENGURUS_MASJID],
        });

        expect(mockPrisma.user.findMany).not.toHaveBeenCalled();
        expect(recipients).toEqual([]);
    });

    it("mencari penerima spesifik berdasarkan daftar userIds yang telah dideduplikasi via findRecipientsByIds()", async () => {
        // Arrange
        mockPrisma.user.findMany.mockResolvedValue([
            {
                id: "u-10",
                name: "Calon Takmir",
                phone: "081234567890",
                role: UserRole.PENGURUS_MASJID,
            },
        ]);
        const repository = new NotificationRepository();

        // Act
        const recipients = await repository.findRecipientsByIds([
            " u-10 ",
            "u-10",
            "",
        ]);
        const emptyRecipients = await repository.findRecipientsByIds(["   ", ""]);

        // Assert
        expect(mockPrisma.user.findMany).toHaveBeenCalledTimes(1);
        expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
            where: {
                id: { in: ["u-10"] },
            },
            select: {
                id: true,
                name: true,
                phone: true,
                role: true,
            },
        });
        expect(recipients).toHaveLength(1);
        expect(recipients[0]?.id).toBe("u-10");
        expect(emptyRecipients).toEqual([]);
    });
});