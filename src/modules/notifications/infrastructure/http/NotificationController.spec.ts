import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    UserRole,
    VerificationStatus,
} from "@/libs/enums";
import type { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import {
    type NotificationActorContext,
    NotificationController,
} from "@/modules/notifications/infrastructure/http/NotificationController";

const { mockResolveNotificationActor } = vi.hoisted(() => ({
    mockResolveNotificationActor: vi.fn(),
}));

vi.mock(
    "@/modules/notifications/infrastructure/http/resolveNotificationActor",
    () => ({
        resolveNotificationActor: mockResolveNotificationActor,
    }),
);

const VALID_NOTIFICATION_ID = "11111111-1111-4111-8111-111111111111";
const VALID_USER_ID = "22222222-2222-4222-8222-222222222222";
const VALID_MOSQUE_ID = "33333333-3333-4333-8333-333333333333";

function createSampleNotificationDTO(
    overrides: Partial<NotificationResponseDTO> = {},
): NotificationResponseDTO {
    return {
        id: VALID_NOTIFICATION_ID,
        userId: VALID_USER_ID,
        roleTarget: UserRole.PENGURUS_MASJID,
        mosqueId: VALID_MOSQUE_ID,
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

function createMockNotificationService(): NotificationService {
    return {
        create: vi.fn(),
        getById: vi.fn(),
        paginate: vi.fn(),
        update: vi.fn(),
        markAllAsRead: vi.fn(),
        delete: vi.fn(),
        restore: vi.fn(),
        sendWorkflowStatusBlast: vi.fn(),
    } as unknown as NotificationService;
}

describe("NotificationController", () => {
    const adminActor: NotificationActorContext = {
        userId: VALID_USER_ID,
        role: UserRole.ADMIN_LTMNU,
    };

    const pengurusActor: NotificationActorContext = {
        userId: VALID_USER_ID,
        role: UserRole.PENGURUS_MASJID,
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe("Autentikasi Sesi pada Seluruh Handler", () => {
        it("mengembalikan response 401 dari resolveNotificationActor jika sesi tidak valid", async () => {
            // Arrange
            const unauthorizedResponse = NextResponse.json(
                {
                    success: false,
                    error: { code: "UNAUTHORIZED", message: "Sesi tidak valid." },
                },
                { status: 401 },
            );
            mockResolveNotificationActor.mockResolvedValue({
                ok: false,
                response: unauthorizedResponse,
            });
            const service = createMockNotificationService();
            const controller = new NotificationController(service);
            const request = new NextRequest("http://localhost:3001/api/notifications");

            // Act
            const paginateRes = await controller.handlePaginate(request);
            const createRes = await controller.handleCreate(request);
            const markAllRes = await controller.handleMarkAllAsRead(request);
            const getRes = await controller.handleGetById(
                VALID_NOTIFICATION_ID,
                request,
            );
            const updateRes = await controller.handleUpdate(
                VALID_NOTIFICATION_ID,
                request,
            );
            const deleteRes = await controller.handleDelete(
                VALID_NOTIFICATION_ID,
                request,
            );
            const restoreRes = await controller.handleRestore(
                VALID_NOTIFICATION_ID,
                request,
            );
            const blastRes = await controller.handleSendWorkflowBlast(request);

            // Assert
            expect(paginateRes).toBe(unauthorizedResponse);
            expect(createRes).toBe(unauthorizedResponse);
            expect(markAllRes).toBe(unauthorizedResponse);
            expect(getRes).toBe(unauthorizedResponse);
            expect(updateRes).toBe(unauthorizedResponse);
            expect(deleteRes).toBe(unauthorizedResponse);
            expect(restoreRes).toBe(unauthorizedResponse);
            expect(blastRes).toBe(unauthorizedResponse);
            expect(service.paginate).not.toHaveBeenCalled();
        });
    });

    describe("handlePaginate", () => {
        it("mengembalikan HTTP 200 dengan daftar notifikasi terpaginasi saat query valid", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: pengurusActor,
            });
            const service = createMockNotificationService();
            const dto = createSampleNotificationDTO();
            vi.mocked(service.paginate).mockResolvedValue({
                ok: true,
                value: {
                    items: [dto],
                    total: 1,
                    unreadCount: 1,
                    page: 1,
                    limit: 10,
                    totalPages: 1,
                },
            });
            const controller = new NotificationController(service);
            const request = new NextRequest(
                "http://localhost:3001/api/notifications?page=1&limit=10&isRead=false",
            );

            // Act
            const response = await controller.handlePaginate(request);
            const body = await response.json();

            // Assert
            expect(response.status).toBe(200);
            expect(body.success).toBe(true);
            expect(body.data.items).toHaveLength(1);
            expect(body.data.unreadCount).toBe(1);
            expect(service.paginate).toHaveBeenCalledWith({
                actorId: pengurusActor.userId,
                actorRole: pengurusActor.role,
                query: expect.objectContaining({
                    page: 1,
                    limit: 10,
                    filter: expect.objectContaining({ isRead: false }),
                }),
            });
        });

        it("mengembalikan HTTP 400 VALIDATION_ERROR saat parameter pagination tidak valid", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: pengurusActor,
            });
            const service = createMockNotificationService();
            const controller = new NotificationController(service);
            const request = new NextRequest(
                "http://localhost:3001/api/notifications?page=0&limit=500",
            );

            // Act
            const response = await controller.handlePaginate(request);
            const body = await response.json();

            // Assert
            expect(response.status).toBe(400);
            expect(body.success).toBe(false);
            expect(body.error.code).toBe("VALIDATION_ERROR");
            expect(service.paginate).not.toHaveBeenCalled();
        });
    });

    describe("handleCreate", () => {
        it("mengembalikan HTTP 201 saat ADMIN_LTMNU membuat notifikasi dengan payload valid", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: adminActor,
            });
            const service = createMockNotificationService();
            const createdDto = createSampleNotificationDTO();
            vi.mocked(service.create).mockResolvedValue({
                ok: true,
                value: createdDto,
            });
            const controller = new NotificationController(service);
            const request = new NextRequest("http://localhost:3001/api/notifications", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: VALID_USER_ID,
                    mosqueId: VALID_MOSQUE_ID,
                    category: NotificationCategory.VERIFICATION,
                    channel: NotificationChannel.BOTH,
                    stateCode: "TERVERIFIKASI",
                    title: "Masjid Terverifikasi",
                    message: "Data Masjid Al-Falah telah terverifikasi.",
                }),
            });

            // Act
            const response = await controller.handleCreate(request);
            const body = await response.json();

            // Assert
            expect(response.status).toBe(201);
            expect(body.success).toBe(true);
            expect(body.data.id).toBe(VALID_NOTIFICATION_ID);
        });

        it("mengembalikan HTTP 403 FORBIDDEN jika PENGURUS_MASJID mencoba membuat notifikasi manual", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: pengurusActor,
            });
            const service = createMockNotificationService();
            const controller = new NotificationController(service);
            const request = new NextRequest("http://localhost:3001/api/notifications", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: VALID_USER_ID,
                    category: NotificationCategory.SYSTEM,
                    channel: NotificationChannel.IN_APP,
                    stateCode: "TEST",
                    title: "Judul",
                    message: "Pesan",
                }),
            });

            // Act
            const response = await controller.handleCreate(request);
            const body = await response.json();

            // Assert
            expect(response.status).toBe(403);
            expect(body.success).toBe(false);
            expect(body.error.code).toBe("FORBIDDEN");
            expect(service.create).not.toHaveBeenCalled();
        });

        it("mengembalikan HTTP 400 VALIDATION_ERROR saat body JSON rusak atau field tidak valid", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: adminActor,
            });
            const service = createMockNotificationService();
            const controller = new NotificationController(service);
            const brokenJsonReq = new NextRequest(
                "http://localhost:3001/api/notifications",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: "{invalid-json",
                },
            );
            const invalidFieldReq = new NextRequest(
                "http://localhost:3001/api/notifications",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ title: "" }),
                },
            );

            // Act
            const brokenRes = await controller.handleCreate(brokenJsonReq);
            const invalidRes = await controller.handleCreate(invalidFieldReq);

            // Assert
            expect(brokenRes.status).toBe(400);
            expect((await brokenRes.json()).error.message).toContain("JSON");
            expect(invalidRes.status).toBe(400);
            expect((await invalidRes.json()).error.code).toBe("VALIDATION_ERROR");
        });
    });

    describe("handleMarkAllAsRead", () => {
        it("mengembalikan HTTP 200 dengan jumlah notifikasi yang ditandai telah dibaca", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: pengurusActor,
            });
            const service = createMockNotificationService();
            vi.mocked(service.markAllAsRead).mockResolvedValue({
                ok: true,
                value: { updatedCount: 6 },
            });
            const controller = new NotificationController(service);
            const request = new NextRequest("http://localhost:3001/api/notifications", {
                method: "PATCH",
            });

            // Act
            const response = await controller.handleMarkAllAsRead(request);
            const body = await response.json();

            // Assert
            expect(response.status).toBe(200);
            expect(body).toEqual({
                success: true,
                data: { updatedCount: 6 },
            });
        });
    });

    describe("handleGetById, handleUpdate, handleDelete, handleRestore", () => {
        it("mengembalikan HTTP 400 jika ID pada path parameter bukan UUID", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: pengurusActor,
            });
            const service = createMockNotificationService();
            const controller = new NotificationController(service);
            const request = new NextRequest(
                "http://localhost:3001/api/notifications/invalid-id",
            );

            // Act
            const getRes = await controller.handleGetById("invalid-id", request);
            const updateRes = await controller.handleUpdate("invalid-id", request);
            const deleteRes = await controller.handleDelete("invalid-id", request);
            const restoreRes = await controller.handleRestore("invalid-id", request);

            // Assert
            expect(getRes.status).toBe(400);
            expect(updateRes.status).toBe(400);
            expect(deleteRes.status).toBe(400);
            expect(restoreRes.status).toBe(400);
            expect(service.getById).not.toHaveBeenCalled();
        });

        it("mengembalikan HTTP 404 saat notifikasi tidak ditemukan", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: pengurusActor,
            });
            const service = createMockNotificationService();
            vi.mocked(service.getById).mockResolvedValue({
                ok: false,
                error: {
                    code: "NOT_FOUND",
                    message: "Notifikasi tidak ditemukan.",
                },
            });
            const controller = new NotificationController(service);
            const request = new NextRequest(
                `http://localhost:3001/api/notifications/${VALID_NOTIFICATION_ID}`,
            );

            // Act
            const response = await controller.handleGetById(
                VALID_NOTIFICATION_ID,
                request,
            );
            const body = await response.json();

            // Assert
            expect(response.status).toBe(404);
            expect(body.error.code).toBe("NOT_FOUND");
        });

        it("mengembalikan HTTP 200 saat handleUpdate valid dan HTTP 400 saat body update kosong/rusak", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: pengurusActor,
            });
            const service = createMockNotificationService();
            const updatedDto = createSampleNotificationDTO({
                isRead: true,
                readAt: "2026-12-11T15:10:00.000Z",
            });
            vi.mocked(service.update).mockResolvedValue({
                ok: true,
                value: updatedDto,
            });
            const controller = new NotificationController(service);

            const validReq = new NextRequest(
                `http://localhost:3001/api/notifications/${VALID_NOTIFICATION_ID}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ isRead: true }),
                },
            );
            const brokenReq = new NextRequest(
                `http://localhost:3001/api/notifications/${VALID_NOTIFICATION_ID}`,
                {
                    method: "PATCH",
                    body: "{bad",
                },
            );
            const emptyReq = new NextRequest(
                `http://localhost:3001/api/notifications/${VALID_NOTIFICATION_ID}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({}),
                },
            );

            // Act
            const validRes = await controller.handleUpdate(
                VALID_NOTIFICATION_ID,
                validReq,
            );
            const brokenRes = await controller.handleUpdate(
                VALID_NOTIFICATION_ID,
                brokenReq,
            );
            const emptyRes = await controller.handleUpdate(
                VALID_NOTIFICATION_ID,
                emptyReq,
            );

            // Assert
            expect(validRes.status).toBe(200);
            expect((await validRes.json()).data.isRead).toBe(true);
            expect(brokenRes.status).toBe(400);
            expect(emptyRes.status).toBe(400);
        });

        it("mengembalikan HTTP 200 saat handleDelete dan handleRestore berhasil", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: pengurusActor,
            });
            const service = createMockNotificationService();
            vi.mocked(service.delete).mockResolvedValue({
                ok: true,
                value: { id: VALID_NOTIFICATION_ID, deleted: true },
            });
            vi.mocked(service.restore).mockResolvedValue({
                ok: true,
                value: createSampleNotificationDTO(),
            });
            const controller = new NotificationController(service);
            const deleteReq = new NextRequest(
                `http://localhost:3001/api/notifications/${VALID_NOTIFICATION_ID}`,
                { method: "DELETE" },
            );
            const restoreReq = new NextRequest(
                `http://localhost:3001/api/notifications/${VALID_NOTIFICATION_ID}/restore`,
                { method: "POST" },
            );

            // Act
            const deleteRes = await controller.handleDelete(
                VALID_NOTIFICATION_ID,
                deleteReq,
            );
            const restoreRes = await controller.handleRestore(
                VALID_NOTIFICATION_ID,
                restoreReq,
            );

            // Assert
            expect(deleteRes.status).toBe(200);
            expect((await deleteRes.json()).data.deleted).toBe(true);
            expect(restoreRes.status).toBe(200);
            expect((await restoreRes.json()).data.id).toBe(VALID_NOTIFICATION_ID);
        });
    });

    describe("handleSendWorkflowBlast", () => {
        it("mengembalikan HTTP 200 dengan ringkasan hasil dual-channel WA blast", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: adminActor,
            });
            const service = createMockNotificationService();
            vi.mocked(service.sendWorkflowStatusBlast).mockResolvedValue({
                ok: true,
                value: {
                    stateCode: "TERVERIFIKASI",
                    totalRecipients: 2,
                    inAppCreatedCount: 2,
                    waSentCount: 2,
                    waFailedCount: 0,
                    waSkippedCount: 0,
                    deliveries: [],
                },
            });
            const controller = new NotificationController(service);
            const request = new NextRequest(
                "http://localhost:3001/api/notifications/wa-blast",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        category: NotificationCategory.VERIFICATION,
                        channel: NotificationChannel.BOTH,
                        mosqueId: VALID_MOSQUE_ID,
                        mosqueName: "Masjid Al-Falah",
                        verificationStatus: VerificationStatus.TERVERIFIKASI,
                    }),
                },
            );

            // Act
            const response = await controller.handleSendWorkflowBlast(request);
            const body = await response.json();

            // Assert
            expect(response.status).toBe(200);
            expect(body.success).toBe(true);
            expect(body.data.waSentCount).toBe(2);
            expect(service.sendWorkflowStatusBlast).toHaveBeenCalledWith(
                expect.objectContaining({
                    actorId: adminActor.userId,
                    actorRole: adminActor.role,
                    category: NotificationCategory.VERIFICATION,
                }),
            );
        });

        it("mengembalikan HTTP 400 saat body JSON rusak atau payload tidak valid", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: adminActor,
            });
            const service = createMockNotificationService();
            const controller = new NotificationController(service);
            const brokenReq = new NextRequest(
                "http://localhost:3001/api/notifications/wa-blast",
                { method: "POST", body: "{broken" },
            );
            const invalidReq = new NextRequest(
                "http://localhost:3001/api/notifications/wa-blast",
                { method: "POST", body: JSON.stringify({ category: "INVALID" }) },
            );

            // Act
            const brokenRes = await controller.handleSendWorkflowBlast(brokenReq);
            const invalidRes = await controller.handleSendWorkflowBlast(invalidReq);

            // Assert
            expect(brokenRes.status).toBe(400);
            expect(invalidRes.status).toBe(400);
        });

        it("mengembalikan HTTP 502 GATEWAY_ERROR jika gateway WhatsApp mengalami kegagalan fatal", async () => {
            // Arrange
            mockResolveNotificationActor.mockResolvedValue({
                ok: true,
                actor: adminActor,
            });
            const service = createMockNotificationService();
            vi.mocked(service.sendWorkflowStatusBlast).mockResolvedValue({
                ok: false,
                error: {
                    code: "GATEWAY_ERROR",
                    message: "Meta Cloud API tidak merespons.",
                },
            });
            const controller = new NotificationController(service);
            const request = new NextRequest(
                "http://localhost:3001/api/notifications/wa-blast",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        category: NotificationCategory.VERIFICATION,
                    }),
                },
            );

            // Act
            const response = await controller.handleSendWorkflowBlast(request);
            const body = await response.json();

            // Assert
            expect(response.status).toBe(502);
            expect(body.error.code).toBe("GATEWAY_ERROR");
        });
    });

    it("meneruskan actorId dan actorRole ke service.paginate() untuk peran PENGURUS_MASJID", async () => {
        // Arrange
        mockResolveNotificationActor.mockResolvedValue({
            ok: true,
            actor: pengurusActor,
        });
        const service = createMockNotificationService();
        vi.mocked(service.paginate).mockResolvedValue({
            ok: true,
            value: {
                items: [],
                total: 0,
                unreadCount: 0,
                page: 1,
                limit: 6,
                totalPages: 0,
            },
        });
        const controller = new NotificationController(service);
        const request = new NextRequest(
            "http://localhost:3001/api/notifications?page=1&limit=6&includeDeleted=true",
        );

        // Act
        const response = await controller.handlePaginate(request);

        // Assert
        expect(response.status).toBe(200);
        expect(service.paginate).toHaveBeenCalledWith({
            actorId: pengurusActor.userId,
            actorRole: UserRole.PENGURUS_MASJID,
            query: expect.objectContaining({
                page: 1,
                limit: 6,
            }),
        });
    });
});