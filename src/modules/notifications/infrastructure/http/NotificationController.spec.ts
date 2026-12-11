import { describe, expect, it, vi } from "vitest";
import { UserRole } from "@/libs/enums";
import type { CreateNotificationUseCase } from "@/modules/notifications/application/usecases/CreateNotificationUseCase";
import type { DeleteNotificationUseCase } from "@/modules/notifications/application/usecases/DeleteNotificationUseCase";
import type { GetNotificationByIdUseCase } from "@/modules/notifications/application/usecases/GetNotificationByIdUseCase";
import type { PaginateNotificationsUseCase } from "@/modules/notifications/application/usecases/PaginateNotificationsUseCase";
import type { RestoreNotificationUseCase } from "@/modules/notifications/application/usecases/RestoreNotificationUseCase";
import type { UpdateNotificationUseCase } from "@/modules/notifications/application/usecases/UpdateNotificationUseCase";
import { NotificationAuthorizationPolicy } from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";
import {
    NotificationController,
    type NotificationActorContext,
} from "@/modules/notifications/infrastructure/http/NotificationController";

describe("NotificationController", () => {
    function setup(actor: NotificationActorContext | null) {
        const createUseCase = { execute: vi.fn() } as unknown as CreateNotificationUseCase;
        const getByIdUseCase = { execute: vi.fn() } as unknown as GetNotificationByIdUseCase;
        const paginateUseCase = {
            execute: vi.fn().mockResolvedValue({
                items: [],
                total: 0,
                page: 1,
                pageSize: 10,
                totalPages: 1,
            }),
        } as unknown as PaginateNotificationsUseCase;
        const updateUseCase = { execute: vi.fn() } as unknown as UpdateNotificationUseCase;
        const deleteUseCase = { execute: vi.fn().mockResolvedValue(true) } as unknown as DeleteNotificationUseCase;
        const restoreUseCase = { execute: vi.fn().mockResolvedValue(true) } as unknown as RestoreNotificationUseCase;

        const resolveActor = vi.fn().mockResolvedValue(actor);
        const controller = new NotificationController(
            {
                policy: new NotificationAuthorizationPolicy(),
                createUseCase,
                getByIdUseCase,
                paginateUseCase,
                updateUseCase,
                deleteUseCase,
                restoreUseCase,
            },
            resolveActor,
        );

        return {
            controller,
            resolveActor,
            createUseCase,
            getByIdUseCase,
            paginateUseCase,
            updateUseCase,
            deleteUseCase,
            restoreUseCase,
        };
    }

    it("mengembalikan 401 jika actor tidak terautentikasi", async () => {
        // Arrange
        const { controller } = setup(null);
        const request = new Request("http://localhost:3000/api/notifications", {
            method: "GET",
        });

        // Act
        const response = await controller.list(request);

        // Assert
        expect(response.status).toBe(401);
    });

    it("mengembalikan 403 jika PENGURUS_MASJID mengakses daftar notifikasi", async () => {
        // Arrange
        const { controller } = setup({
            id: "user-pengurus",
            name: "Pengurus Masjid",
            role: UserRole.PENGURUS_MASJID,
        });
        const request = new Request("http://localhost:3000/api/notifications", {
            method: "GET",
        });

        // Act
        const response = await controller.list(request);

        // Assert
        expect(response.status).toBe(403);
    });

    it("mengembalikan 400 saat body JSON pada create tidak valid", async () => {
        // Arrange
        const { controller } = setup({
            id: "admin-ltmnu",
            name: "Admin LTMNU",
            role: UserRole.ADMIN_LTMNU,
        });
        const request = new Request("http://localhost:3000/api/notifications", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{invalid-json",
        });

        // Act
        const response = await controller.create(request);

        // Assert
        expect(response.status).toBe(400);
    });

    it("mengembalikan 400 saat validasi Zod pada create gagal", async () => {
        // Arrange
        const { controller } = setup({
            id: "admin-ltmnu",
            name: "Admin LTMNU",
            role: UserRole.ADMIN_LTMNU,
        });
        const request = new Request("http://localhost:3000/api/notifications", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ eventType: "INVALID_EVENT" }),
        });

        // Act
        const response = await controller.create(request);

        // Assert
        expect(response.status).toBe(400);
    });

    it("mengembalikan 201 saat SUPER_ADMIN membuat notifikasi valid", async () => {
        // Arrange
        const { controller, createUseCase } = setup({
            id: "super-admin",
            name: "Super Admin",
            role: UserRole.SUPER_ADMIN,
        });
        vi.mocked(createUseCase.execute).mockResolvedValue({
            id: "notif-1",
            code: "NTF-12345678",
            eventType: "NEW_REGISTRATION",
            channel: "WHATSAPP_WEBSOCKET",
            status: "SENT_VIA_WS",
            targetRoles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
            title: "Pendaftaran Masjid Baru",
            message: "Masjid baru mendaftar.",
            metadata: {
                actor: { name: "Pengurus Masjid" },
                target: { kind: "REGISTRATION", id: "mosque-1", name: "Masjid Agung" },
                deliveries: [],
                wsEventName: "notification:whatsapp:dispatch",
            },
            createdAt: "2026-12-11T00:00:00.000Z",
            updatedAt: "2026-12-11T00:00:00.000Z",
            deletedAt: null,
        });

        const request = new Request("http://localhost:3000/api/notifications", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                eventType: "NEW_REGISTRATION",
                title: "Pendaftaran Masjid Baru",
                message: "Masjid baru mendaftar.",
                actor: { name: "Pengurus Masjid" },
                target: { kind: "REGISTRATION", id: "mosque-1", name: "Masjid Agung" },
            }),
        });

        // Act
        const response = await controller.create(request);
        const json = await response.json();

        // Assert
        expect(response.status).toBe(201);
        expect(json.data.id).toBe("notif-1");
    });

    it("menolak ADMIN_LTMNU melakukan remove (403) dan mengizinkan SUPER_ADMIN (200)", async () => {
        // Arrange
        const ltmnuSetup = setup({
            id: "admin-ltmnu",
            name: "Admin LTMNU",
            role: UserRole.ADMIN_LTMNU,
        });
        const superAdminSetup = setup({
            id: "super-admin",
            name: "Super Admin",
            role: UserRole.SUPER_ADMIN,
        });

        const reqLtmnu = new Request("http://localhost:3000/api/notifications/notif-1", {
            method: "DELETE",
        });
        const reqSuperAdmin = new Request("http://localhost:3000/api/notifications/notif-1", {
            method: "DELETE",
        });

        // Act
        const resLtmnu = await ltmnuSetup.controller.remove(reqLtmnu, "notif-1");
        const resSuperAdmin = await superAdminSetup.controller.remove(reqSuperAdmin, "notif-1");

        // Assert
        expect(resLtmnu.status).toBe(403);
        expect(resSuperAdmin.status).toBe(200);
    });
});