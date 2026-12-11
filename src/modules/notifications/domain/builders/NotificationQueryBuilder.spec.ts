import { describe, expect, it } from "vitest";
import { NotificationQueryBuilder } from "@/modules/notifications/domain/builders/NotificationQueryBuilder";

describe("NotificationQueryBuilder", () => {
    it("menghasilkan konfigurasi default yang ternormalisasi saat dipanggil tanpa parameter", () => {
        // Arrange
        const builder = new NotificationQueryBuilder();

        // Act
        const query = builder.build();

        // Assert
        expect(query).toEqual({
            page: 1,
            pageSize: 10,
            offset: 0,
            filter: {
                search: "",
                eventType: undefined,
                channel: undefined,
                status: undefined,
                targetRole: undefined,
                mosqueId: undefined,
                includeDeleted: false,
            },
        });
    });

    it("menormalisasi halaman tidak valid, batas maksimal pageSize, pencarian, dan mosqueId", () => {
        // Arrange
        const builder = new NotificationQueryBuilder()
            .withPagination(0, 500)
            .withFilter({
                search: "  Masjid Al Fattah  ",
                eventType: "APPROVAL_CHANGED",
                status: "SENT_VIA_WS",
                targetRole: "ADMIN_LTMNU",
                mosqueId: "  mosque-01  ",
                includeDeleted: true,
            });

        // Act
        const query = builder.build();

        // Assert
        expect(query).toEqual({
            page: 1,
            pageSize: 100,
            offset: 0,
            filter: {
                search: "masjid al fattah",
                eventType: "APPROVAL_CHANGED",
                channel: undefined,
                status: "SENT_VIA_WS",
                targetRole: "ADMIN_LTMNU",
                mosqueId: "mosque-01",
                includeDeleted: true,
            },
        });
    });

    it("menghitung offset dengan tepat pada halaman lebih dari satu", () => {
        // Arrange
        const builder = new NotificationQueryBuilder().withPagination(3, 25);

        // Act
        const query = builder.build();

        // Assert
        expect(query.page).toBe(3);
        expect(query.pageSize).toBe(25);
        expect(query.offset).toBe(50);
    });
});