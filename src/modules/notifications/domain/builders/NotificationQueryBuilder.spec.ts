import { describe, expect, it } from "vitest";
import { NotificationQueryBuilder } from "@/modules/notifications/domain/builders/NotificationQueryBuilder";

describe("NotificationQueryBuilder", () => {
    it("mengembalikan filter default dengan includeDeleted bernilai false", () => {
        // Arrange
        const builder = new NotificationQueryBuilder();

        // Act
        const filter = builder.build();

        // Assert
        expect(filter).toEqual({
            includeDeleted: false,
        });
    });

    it("menyusun seluruh kriteria filter secara berantai (fluent)", () => {
        // Arrange
        const builder = new NotificationQueryBuilder();

        // Act
        const filter = builder
            .forUser("22222222-2222-4222-8222-222222222222")
            .forMosque("33333333-3333-4333-8333-333333333333")
            .withCategory("VERIFICATION")
            .withChannel("BOTH")
            .withReadStatus(false)
            .withWaStatus("SENT")
            .withStateCode("TERVERIFIKASI")
            .withSearch("  Masjid Al-Ikhlas  ")
            .includeDeleted(true)
            .build();

        // Assert
        expect(filter).toEqual({
            userId: "22222222-2222-4222-8222-222222222222",
            mosqueId: "33333333-3333-4333-8333-333333333333",
            category: "VERIFICATION",
            channel: "BOTH",
            isRead: false,
            waStatus: "SENT",
            stateCode: "TERVERIFIKASI",
            search: "Masjid Al-Ikhlas",
            includeDeleted: true,
        });
    });

    it("mengabaikan nilai undefined dan string kosong atau whitespace", () => {
        // Arrange
        const builder = new NotificationQueryBuilder();

        // Act
        const filter = builder
            .forUser("   ")
            .forMosque(undefined)
            .withCategory(undefined)
            .withChannel(undefined)
            .withReadStatus(undefined)
            .withWaStatus(undefined)
            .withStateCode("")
            .withSearch("   ")
            .build();

        // Assert
        expect(filter).toEqual({
            includeDeleted: false,
        });
    });

    it("mengembalikan salinan filter agar mutasi eksternal tidak mengubah state internal builder", () => {
        // Arrange
        const builder = new NotificationQueryBuilder().forUser("user-1");

        // Act
        const firstBuild = builder.build();
        const secondBuild = builder.withReadStatus(true).build();

        // Assert
        expect(firstBuild).toEqual({
            userId: "user-1",
            includeDeleted: false,
        });
        expect(secondBuild).toEqual({
            userId: "user-1",
            isRead: true,
            includeDeleted: false,
        });
    });
});