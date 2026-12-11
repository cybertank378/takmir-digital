// src/modules/notifications/application/usecases/PaginateNotificationsUseCase.spec.ts
import { describe, expect, it, vi } from "vitest";
import { PaginateNotificationsUseCase } from "@/modules/notifications/application/usecases/PaginateNotificationsUseCase";
import { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";
import type { NotificationRepositoryPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { NotificationMapper } from "@/modules/notifications/domain/mappers/NotificationMapper";
import { NotificationCode } from "@/modules/notifications/domain/value-objects/NotificationCode";

describe("PaginateNotificationsUseCase", () => {
    it("mengembalikan hasil paginasi lengkap dengan perhitungan totalPages", async () => {
        // Arrange
        const entity = new NotificationEntity({
            id: "notif-10",
            code: NotificationCode.create("NTF-00000010"),
            eventType: "APPROVAL_CHANGED",
            channel: "WHATSAPP_WEBSOCKET",
            status: "SENT_VIA_WS",
            targetRoles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
            title: "Persetujuan Verifikasi Diperbarui",
            message: "Status verifikasi masjid telah diperbarui.",
            metadata: {
                actor: { id: "admin-1", name: "Admin LTMNU", role: "ADMIN_LTMNU" },
                target: {
                    kind: "APPROVAL",
                    id: "mosque-10",
                    mosqueId: "mosque-10",
                    code: "MSJ-010",
                    name: "Masjid Al Falah",
                    previousStatus: "DIREKOMENDASIKAN",
                    currentStatus: "TERVERIFIKASI",
                },
                deliveries: [],
                wsEventName: "notification:whatsapp:dispatch",
            },
            createdAt: new Date("2026-12-10T10:00:00.000Z"),
            updatedAt: new Date("2026-12-10T10:05:00.000Z"),
            deletedAt: null,
        });

        const repo: NotificationRepositoryPort = {
            save: vi.fn(),
            update: vi.fn(),
            findById: vi.fn(),
            paginate: vi.fn().mockResolvedValue({
                items: [entity],
                total: 21,
            }),
            softDelete: vi.fn(),
            restore: vi.fn(),
        };

        const useCase = new PaginateNotificationsUseCase(repo, new NotificationMapper());

        // Act
        const result = await useCase.execute({
            page: 2,
            pageSize: 10,
            search: "Al Falah",
            eventType: "APPROVAL_CHANGED",
            status: "SENT_VIA_WS",
            targetRole: "ADMIN_LTMNU",
            mosqueId: "mosque-10",
            includeDeleted: false,
        });

        // Assert
        expect(repo.paginate).toHaveBeenCalledTimes(1);
        expect(repo.paginate).toHaveBeenCalledWith({
            page: 2,
            pageSize: 10,
            offset: 10,
            filter: {
                search: "al falah",
                eventType: "APPROVAL_CHANGED",
                channel: undefined,
                status: "SENT_VIA_WS",
                targetRole: "ADMIN_LTMNU",
                mosqueId: "mosque-10",
                includeDeleted: false,
            },
        });
        expect(result).toEqual({
            items: [
                {
                    id: "notif-10",
                    code: "NTF-00000010",
                    eventType: "APPROVAL_CHANGED",
                    channel: "WHATSAPP_WEBSOCKET",
                    status: "SENT_VIA_WS",
                    targetRoles: ["SUPER_ADMIN", "ADMIN_LTMNU"],
                    title: "Persetujuan Verifikasi Diperbarui",
                    message: "Status verifikasi masjid telah diperbarui.",
                    metadata: entity.metadata,
                    createdAt: "2026-12-10T10:00:00.000Z",
                    updatedAt: "2026-12-10T10:05:00.000Z",
                    deletedAt: null,
                },
            ],
            total: 21,
            page: 2,
            pageSize: 10,
            totalPages: 3,
        });
    });

    it("menetapkan totalPages minimal 1 ketika total data kosong", async () => {
        // Arrange
        const repo: NotificationRepositoryPort = {
            save: vi.fn(),
            update: vi.fn(),
            findById: vi.fn(),
            paginate: vi.fn().mockResolvedValue({
                items: [],
                total: 0,
            }),
            softDelete: vi.fn(),
            restore: vi.fn(),
        };

        const useCase = new PaginateNotificationsUseCase(repo, new NotificationMapper());

        // Act
        const result = await useCase.execute({});

        // Assert
        expect(result.items).toEqual([]);
        expect(result.total).toBe(0);
        expect(result.page).toBe(1);
        expect(result.pageSize).toBe(10);
        expect(result.totalPages).toBe(1);
    });
});