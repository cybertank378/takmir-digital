// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    PublicationStatus,
    UserRole,
    VerificationStatus,
} from "@/libs/enums";
import type {
    NotificationResponseDTO,
    PaginatedNotificationsResponseDTO,
    WorkflowStatusBlastResponseDTO,
} from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import { useNotificationApi } from "@/modules/notifications/presentation/hooks/useNotificationApi";

function createNotificationDTO(
    overrides: Partial<NotificationResponseDTO> = {},
): NotificationResponseDTO {
    return {
        id: "11111111-1111-4111-8111-111111111111",
        userId: "22222222-2222-4222-8222-222222222222",
        roleTarget: UserRole.PENGURUS_MASJID,
        mosqueId: "33333333-3333-4333-8333-333333333333",
        referenceId: null,
        category: NotificationCategory.VERIFICATION,
        type: "verifikasi",
        channel: NotificationChannel.BOTH,
        stateCode: "TERVERIFIKASI",
        title: "Masjid Terverifikasi",
        message: "Data Masjid Al-Falah telah terverifikasi.",
        isRead: false,
        readAt: null,
        waStatus: NotificationDeliveryStatus.SENT,
        waMessageId: "wamid.12345",
        waError: null,
        waAttempts: 1,
        waNextRetryAt: null,
        metadata: {
            mosqueName: "Masjid Al-Falah",
            verificationStatus: VerificationStatus.TERVERIFIKASI,
        },
        createdAt: "2026-12-11T15:00:00.000Z",
        updatedAt: "2026-12-11T15:00:00.000Z",
        ...overrides,
    };
}

function createJsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}

describe("useNotificationApi", () => {
    const mockFetch = vi.fn<typeof fetch>();

    beforeEach(() => {
        vi.clearAllMocks();
        vi.stubGlobal("fetch", mockFetch);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("menginisialisasi state default dengan daftar kosong, unreadCount 0, dan tanpa error", () => {
        // Arrange & Act
        const { result } = renderHook(() => useNotificationApi());

        // Assert
        expect(result.current.notifications).toEqual([]);
        expect(result.current.unreadCount).toBe(0);
        expect(result.current.pagination).toEqual({
            total: 0,
            page: 1,
            limit: 10,
            totalPages: 0,
        });
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isSubmitting).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it("mengambil daftar notifikasi terpaginasi melalui fetchNotifications() dan memperbarui state", async () => {
        // Arrange
        const item = createNotificationDTO();
        const paginatedPayload: PaginatedNotificationsResponseDTO = {
            items: [item],
            total: 15,
            unreadCount: 4,
            page: 2,
            limit: 5,
            totalPages: 3,
        };
        mockFetch.mockResolvedValueOnce(
            createJsonResponse({ success: true, data: paginatedPayload }),
        );
        const { result } = renderHook(() => useNotificationApi());

        // Act
        let actionResult: Awaited<
            ReturnType<typeof result.current.fetchNotifications>
        > | undefined;
        await act(async () => {
            actionResult = await result.current.fetchNotifications({
                page: 2,
                limit: 5,
                category: NotificationCategory.VERIFICATION,
                isRead: false,
                search: "Al-Falah",
            });
        });

        // Assert
        expect(actionResult?.ok).toBe(true);
        expect(mockFetch).toHaveBeenCalledTimes(1);
        const [calledUrl, calledInit] = mockFetch.mock.calls[0] ?? [];
        expect(calledUrl).toBe(
            "/api/notifications?page=2&limit=5&category=VERIFICATION&isRead=false&search=Al-Falah",
        );
        expect(calledInit?.method).toBe("GET");
        expect(result.current.notifications).toEqual([item]);
        expect(result.current.unreadCount).toBe(4);
        expect(result.current.pagination).toEqual({
            total: 15,
            page: 2,
            limit: 5,
            totalPages: 3,
        });
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it("menyimpan error ke state dan dapat dibersihkan via clearError() ketika API gagal", async () => {
        // Arrange
        mockFetch.mockResolvedValueOnce(
            createJsonResponse(
                {
                    success: false,
                    error: {
                        code: "FORBIDDEN",
                        message: "Akses ditolak.",
                    },
                },
                403,
            ),
        );
        const { result } = renderHook(() => useNotificationApi());

        // Act
        let actionResult: Awaited<
            ReturnType<typeof result.current.fetchNotifications>
        > | undefined;
        await act(async () => {
            actionResult = await result.current.fetchNotifications();
        });

        // Assert
        expect(actionResult?.ok).toBe(false);
        expect(result.current.error).toEqual({
            code: "FORBIDDEN",
            message: "Akses ditolak.",
        });

        // Act clearError
        act(() => {
            result.current.clearError();
        });

        // Assert cleared
        expect(result.current.error).toBeNull();
    });

    it("mengambil detail satu notifikasi melalui getNotificationById()", async () => {
        // Arrange
        const dto = createNotificationDTO();
        mockFetch.mockResolvedValueOnce(
            createJsonResponse({ success: true, data: dto }),
        );
        const { result } = renderHook(() => useNotificationApi());

        // Act
        let actionResult: Awaited<
            ReturnType<typeof result.current.getNotificationById>
        > | undefined;
        await act(async () => {
            actionResult = await result.current.getNotificationById(dto.id);
        });

        // Assert
        expect(actionResult).toEqual({ ok: true, data: dto });
        expect(mockFetch).toHaveBeenCalledWith(
            `/api/notifications/${dto.id}`,
            expect.objectContaining({ method: "GET" }),
        );
    });

    it("menambahkan notifikasi baru ke awal daftar saat createNotification() berhasil", async () => {
        // Arrange
        const createdDto = createNotificationDTO({
            id: "99999999-9999-4999-8999-999999999999",
            title: "Notifikasi Baru",
            isRead: false,
        });
        mockFetch.mockResolvedValueOnce(
            createJsonResponse({ success: true, data: createdDto }, 201),
        );
        const { result } = renderHook(() => useNotificationApi());

        // Act
        let actionResult: Awaited<
            ReturnType<typeof result.current.createNotification>
        > | undefined;
        await act(async () => {
            actionResult = await result.current.createNotification({
                userId: createdDto.userId,
                mosqueId: createdDto.mosqueId,
                category: createdDto.category,
                channel: createdDto.channel,
                stateCode: createdDto.stateCode,
                title: createdDto.title,
                message: createdDto.message,
            });
        });

        // Assert
        expect(actionResult?.ok).toBe(true);
        expect(result.current.notifications[0]?.id).toBe(createdDto.id);
        expect(result.current.unreadCount).toBe(1);
        expect(result.current.pagination.total).toBe(1);
    });

    it("menandai satu notifikasi sebagai sudah dibaca via markAsRead() dan mengurangi unreadCount", async () => {
        // Arrange
        const unreadItem = createNotificationDTO({ isRead: false });
        const readItem = createNotificationDTO({
            isRead: true,
            readAt: "2026-12-11T15:30:00.000Z",
        });

        mockFetch
            .mockResolvedValueOnce(
                createJsonResponse({
                    success: true,
                    data: {
                        items: [unreadItem],
                        total: 1,
                        unreadCount: 1,
                        page: 1,
                        limit: 10,
                        totalPages: 1,
                    },
                }),
            )
            .mockResolvedValueOnce(
                createJsonResponse({ success: true, data: readItem }),
            );

        const { result } = renderHook(() => useNotificationApi());

        await act(async () => {
            await result.current.fetchNotifications();
        });
        expect(result.current.unreadCount).toBe(1);

        // Act
        await act(async () => {
            await result.current.markAsRead(unreadItem.id);
        });

        // Assert
        expect(mockFetch).toHaveBeenNthCalledWith(
            2,
            `/api/notifications/${unreadItem.id}`,
            expect.objectContaining({
                method: "PATCH",
                body: JSON.stringify({ isRead: true }),
            }),
        );
        expect(result.current.notifications[0]?.isRead).toBe(true);
        expect(result.current.unreadCount).toBe(0);
    });

    it("menandai seluruh notifikasi sebagai dibaca via markAllAsRead() dan mereset unreadCount ke 0", async () => {
        // Arrange
        const item1 = createNotificationDTO({
            id: "11111111-1111-4111-8111-111111111111",
            isRead: false,
        });
        const item2 = createNotificationDTO({
            id: "22222222-2222-4222-8222-222222222222",
            isRead: false,
        });

        mockFetch
            .mockResolvedValueOnce(
                createJsonResponse({
                    success: true,
                    data: {
                        items: [item1, item2],
                        total: 2,
                        unreadCount: 2,
                        page: 1,
                        limit: 10,
                        totalPages: 1,
                    },
                }),
            )
            .mockResolvedValueOnce(
                createJsonResponse({ success: true, data: { updatedCount: 2 } }),
            );

        const { result } = renderHook(() => useNotificationApi());

        await act(async () => {
            await result.current.fetchNotifications();
        });

        // Act
        let actionResult: Awaited<
            ReturnType<typeof result.current.markAllAsRead>
        > | undefined;
        await act(async () => {
            actionResult = await result.current.markAllAsRead();
        });

        // Assert
        expect(actionResult).toEqual({
            ok: true,
            data: { updatedCount: 2 },
        });
        expect(result.current.unreadCount).toBe(0);
        expect(result.current.notifications.every((n) => n.isRead)).toBe(true);
    });

    it("menghapus notifikasi via deleteNotification() dan memulihkannya via restoreNotification()", async () => {
        // Arrange
        const item = createNotificationDTO({ isRead: false });

        mockFetch
            .mockResolvedValueOnce(
                createJsonResponse({
                    success: true,
                    data: {
                        items: [item],
                        total: 1,
                        unreadCount: 1,
                        page: 1,
                        limit: 10,
                        totalPages: 1,
                    },
                }),
            )
            .mockResolvedValueOnce(
                createJsonResponse({
                    success: true,
                    data: { id: item.id, deleted: true },
                }),
            )
            .mockResolvedValueOnce(
                createJsonResponse({
                    success: true,
                    data: item,
                }),
            );

        const { result } = renderHook(() => useNotificationApi());

        await act(async () => {
            await result.current.fetchNotifications();
        });

        // Act delete
        await act(async () => {
            await result.current.deleteNotification(item.id);
        });

        // Assert after delete
        expect(result.current.notifications).toHaveLength(0);
        expect(result.current.unreadCount).toBe(0);
        expect(result.current.pagination.total).toBe(0);

        // Act restore
        await act(async () => {
            await result.current.restoreNotification(item.id);
        });

        // Assert after restore
        expect(mockFetch).toHaveBeenNthCalledWith(
            3,
            `/api/notifications/${item.id}/restore`,
            expect.objectContaining({ method: "POST" }),
        );
        expect(result.current.notifications).toHaveLength(1);
        expect(result.current.unreadCount).toBe(1);
        expect(result.current.pagination.total).toBe(1);
    });

    it("mengirim dual-channel workflow blast melalui sendWorkflowStatusBlast()", async () => {
        // Arrange
        const blastSummary: WorkflowStatusBlastResponseDTO = {
            stateCode: "DISETUJUI",
            totalRecipients: 3,
            inAppCreatedCount: 3,
            waSentCount: 2,
            waFailedCount: 0,
            waSkippedCount: 1,
            deliveries: [],
        };
        mockFetch.mockResolvedValueOnce(
            createJsonResponse({ success: true, data: blastSummary }),
        );
        const { result } = renderHook(() => useNotificationApi());

        // Act
        let actionResult: Awaited<
            ReturnType<typeof result.current.sendWorkflowStatusBlast>
        > | undefined;
        await act(async () => {
            actionResult = await result.current.sendWorkflowStatusBlast({
                category: NotificationCategory.PUBLICATION,
                channel: NotificationChannel.BOTH,
                mosqueId: "33333333-3333-4333-8333-333333333333",
                mosqueName: "Masjid Jami An-Nur",
                publicationStatus: PublicationStatus.DISETUJUI,
                targetRoles: [UserRole.PENGURUS_MASJID, UserRole.ADMIN_LTMNU],
            });
        });

        // Assert
        expect(actionResult).toEqual({
            ok: true,
            data: blastSummary,
        });
        expect(mockFetch).toHaveBeenCalledWith(
            "/api/notifications/wa-blast",
            expect.objectContaining({
                method: "POST",
            }),
        );
    });
});