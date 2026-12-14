import { describe, expect, it } from "vitest";
import { buildPublicationQuery } from "@/modules/publication/domain/builders/PublicationQueryBuilder";

describe("PublicationQueryBuilder", () => {
    it("menggunakan nilai default saat filter kosong diberikan", () => {
        // Arrange
        const filter = {};

        // Act
        const query = buildPublicationQuery(filter);

        // Assert
        expect(query).toEqual({
            search: undefined,
            status: undefined,
            mosqueId: undefined,
            submittedById: undefined,
            overdueOnly: false,
            page: 1,
            limit: 10,
            skip: 0,
        });
    });

    it("melakukan trim pada kata kunci pencarian dan mengubah string spasi menjadi undefined", () => {
        // Arrange & Act
        const trimmed = buildPublicationQuery({ search: "  Masjid Al-Ittihad  " });
        const blank = buildPublicationQuery({ search: "     " });

        // Assert
        expect(trimmed.search).toBe("Masjid Al-Ittihad");
        expect(blank.search).toBeUndefined();
    });

    it("membatasi nilai page minimal 1 dan menghitung offset skip secara akurat", () => {
        // Arrange & Act
        const negativePage = buildPublicationQuery({ page: -3, limit: 15 });
        const decimalPage = buildPublicationQuery({ page: 3.9, limit: 20 });

        // Assert
        expect(negativePage.page).toBe(1);
        expect(negativePage.skip).toBe(0);
        expect(decimalPage.page).toBe(3);
        expect(decimalPage.skip).toBe(40);
    });

    it("membatasi nilai limit di rentang 1 hingga 50 dengan pembulatan ke bawah", () => {
        // Arrange & Act
        const belowMin = buildPublicationQuery({ limit: 0 });
        const aboveMax = buildPublicationQuery({ limit: 120 });
        const decimalLimit = buildPublicationQuery({ page: 2, limit: 12.8 });

        // Assert
        expect(belowMin.limit).toBe(1);
        expect(aboveMax.limit).toBe(50);
        expect(decimalLimit.limit).toBe(12);
        expect(decimalLimit.skip).toBe(12);
    });

    it("meneruskan filter status, mosqueId, submittedById, dan overdueOnly", () => {
        // Arrange
        const filter = {
            status: "MENUNGGU_PERSETUJUAN" as const,
            mosqueId: "mosque-123",
            submittedById: "admin-456",
            overdueOnly: true,
            page: 2,
            limit: 25,
        };

        // Act
        const query = buildPublicationQuery(filter);

        // Assert
        expect(query).toEqual({
            search: undefined,
            status: "MENUNGGU_PERSETUJUAN",
            mosqueId: "mosque-123",
            submittedById: "admin-456",
            overdueOnly: true,
            page: 2,
            limit: 25,
            skip: 25,
        });
    });
});