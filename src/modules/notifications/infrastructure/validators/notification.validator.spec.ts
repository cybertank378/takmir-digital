import {
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    PublicationStatus,
    UserRole,
    VerificationStatus,
} from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
    createNotificationSchema,
    formatNotificationZodError,
    notificationIdParamSchema,
    paginateNotificationsQuerySchema,
    sendWorkflowStatusBlastBodySchema,
    updateNotificationSchema,
} from "@/modules/notifications/infrastructure/validators/notification.validator";

describe("notification.validator", () => {
    describe("notificationIdParamSchema", () => {
        it("menerima UUID v4 yang valid dan menolak string non-UUID", () => {
            // Arrange
            const validParam = { id: "11111111-1111-4111-8111-111111111111" };
            const invalidParam = { id: "not-a-valid-uuid" };

            // Act
            const validResult = notificationIdParamSchema.safeParse(validParam);
            const invalidResult = notificationIdParamSchema.safeParse(invalidParam);

            // Assert
            expect(validResult.success).toBe(true);
            expect(invalidResult.success).toBe(false);
        });
    });

    describe("createNotificationSchema", () => {
        it("memvalidasi dan melakukan trim pada payload notifikasi baru", () => {
            // Arrange
            const rawPayload = {
                userId: "22222222-2222-4222-8222-222222222222",
                mosqueId: "33333333-3333-4333-8333-333333333333",
                category: NotificationCategory.VERIFICATION,
                channel: NotificationChannel.BOTH,
                stateCode: "  TERVERIFIKASI  ",
                title: "  Masjid Terverifikasi  ",
                message: "  Data masjid telah disetujui oleh Admin LTMNU.  ",
                metadata: {
                    mosqueName: "Masjid Al-Ikhlas",
                    verificationStatus: VerificationStatus.TERVERIFIKASI,
                },
            };

            // Act
            const result = createNotificationSchema.safeParse(rawPayload);

            // Assert
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.stateCode).toBe("TERVERIFIKASI");
                expect(result.data.title).toBe("Masjid Terverifikasi");
                expect(result.data.message).toBe(
                    "Data masjid telah disetujui oleh Admin LTMNU.",
                );
            }
        });

        it("menolak payload dengan judul kosong atau category tidak valid", () => {
            // Arrange
            const invalidPayload = {
                userId: "22222222-2222-4222-8222-222222222222",
                category: "INVALID_CATEGORY",
                channel: NotificationChannel.IN_APP,
                stateCode: "DIAJUKAN",
                title: "   ",
                message: "Pesan valid",
            };

            // Act
            const result = createNotificationSchema.safeParse(invalidPayload);

            // Assert
            expect(result.success).toBe(false);
            if (!result.success) {
                const formatted = formatNotificationZodError(result.error);
                expect(formatted).toContain("category");
                expect(formatted).toContain("title");
            }
        });
    });

    describe("updateNotificationSchema", () => {
        it("mengonversi string ISO-8601 pada readAt menjadi objek Date", () => {
            // Arrange
            const payload = {
                isRead: true,
                readAt: "2026-12-11T14:30:00.000Z",
                waStatus: NotificationDeliveryStatus.SENT,
                waMessageId: "wamid.HBgNNjI4MTIz",
            };

            // Act
            const result = updateNotificationSchema.safeParse(payload);

            // Assert
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.isRead).toBe(true);
                expect(result.data.readAt).toBeInstanceOf(Date);
                expect(result.data.readAt?.toISOString()).toBe("2026-12-11T14:30:00.000Z");
            }
        });

        it("menolak objek pembaruan kosong tanpa satu pun field", () => {
            // Arrange
            const emptyPayload = {};

            // Act
            const result = updateNotificationSchema.safeParse(emptyPayload);

            // Assert
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(formatNotificationZodError(result.error)).toContain(
                    "Minimal satu field pembaruan harus disertakan.",
                );
            }
        });
    });

    describe("paginateNotificationsQuerySchema", () => {
        it("menerapkan nilai default page 1, limit 10, dan includeDeleted false", () => {
            // Arrange
            const emptyQuery = {};

            // Act
            const result = paginateNotificationsQuerySchema.safeParse(emptyQuery);

            // Assert
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data).toEqual({
                    page: 1,
                    limit: 10,
                    filter: {
                        userId: undefined,
                        mosqueId: undefined,
                        category: undefined,
                        channel: undefined,
                        isRead: undefined,
                        waStatus: undefined,
                        stateCode: undefined,
                        includeDeleted: false,
                        search: undefined,
                    },
                    include: undefined,
                });
            }
        });

        it("mem-parsing query string boolean 'false' dan 'true' secara akurat menjadi PaginateNotificationsRequestDTO", () => {
            // Arrange
            const rawQuery = {
                page: "2",
                limit: "25",
                userId: "22222222-2222-4222-8222-222222222222",
                category: NotificationCategory.PUBLICATION,
                isRead: "false",
                includeDeleted: "true",
                search: "  Al-Falah  ",
                includeUser: "true",
                includeMosque: "false",
            };

            // Act
            const result = paginateNotificationsQuerySchema.safeParse(rawQuery);

            // Assert
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.page).toBe(2);
                expect(result.data.limit).toBe(25);
                expect(result.data.filter.isRead).toBe(false);
                expect(result.data.filter.includeDeleted).toBe(true);
                expect(result.data.filter.search).toBe("Al-Falah");
                expect(result.data.include).toEqual({
                    user: true,
                    mosque: false,
                });
            }
        });

        it("menolak limit di atas 100 atau nilai boolean query yang tidak valid", () => {
            // Arrange
            const invalidQuery = {
                limit: "250",
                isRead: "bukan-boolean",
            };

            // Act
            const result = paginateNotificationsQuerySchema.safeParse(invalidQuery);

            // Assert
            expect(result.success).toBe(false);
        });
    });

    describe("sendWorkflowStatusBlastBodySchema", () => {
        it("memvalidasi payload workflow blast dengan default channel BOTH", () => {
            // Arrange
            const payload = {
                category: NotificationCategory.PUBLICATION,
                mosqueId: "33333333-3333-4333-8333-333333333333",
                mosqueName: "Masjid Jami An-Nur",
                publicationStatus: PublicationStatus.DISETUJUI,
                targetRoles: [UserRole.PENGURUS_MASJID, UserRole.ADMIN_LTMNU],
                notes: "Profil masjid siap ditayangkan.",
            };

            // Act
            const result = sendWorkflowStatusBlastBodySchema.safeParse(payload);

            // Assert
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.channel).toBe(NotificationChannel.BOTH);
                expect(result.data.publicationStatus).toBe(PublicationStatus.DISETUJUI);
                expect(result.data.targetRoles).toEqual([
                    UserRole.PENGURUS_MASJID,
                    UserRole.ADMIN_LTMNU,
                ]);
            }
        });

        it("menolak targetRoles berupa array kosong", () => {
            // Arrange
            const payload = {
                category: NotificationCategory.VERIFICATION,
                targetRoles: [],
            };

            // Act
            const result = sendWorkflowStatusBlastBodySchema.safeParse(payload);

            // Assert
            expect(result.success).toBe(false);
        });
    });
});