import { describe, expect, it } from "vitest";
import { NotificationPhoneNumber } from "@/modules/notifications/domain/value-objects/NotificationPhoneNumber";

describe("NotificationPhoneNumber", () => {
    it("menormalisasi nomor lokal berawalan 08 menjadi 628", () => {
        // Arrange
        const rawPhone = "0812-3456-7890";

        // Act
        const phone = NotificationPhoneNumber.create(rawPhone);

        // Assert
        expect(phone).not.toBeNull();
        expect(phone?.value).toBe("6281234567890");
        expect(phone?.toString()).toBe("6281234567890");
    });

    it("menerima nomor internasional berawalan +628 dan menghapus simbol non-digit", () => {
        // Arrange
        const rawPhone = "+62 813-9876-5432";

        // Act
        const phone = NotificationPhoneNumber.create(rawPhone);

        // Assert
        expect(phone).not.toBeNull();
        expect(phone?.value).toBe("6281398765432");
    });

    it("menormalisasi nomor tanpa awalan 0 atau 62 yang dimulai dengan 8", () => {
        // Arrange
        const rawPhone = "81234567890";

        // Act
        const phone = NotificationPhoneNumber.create(rawPhone);

        // Assert
        expect(phone).not.toBeNull();
        expect(phone?.value).toBe("6281234567890");
    });

    it("mengembalikan null untuk nomor kosong, terlalu pendek, atau bukan prefix seluler Indonesia", () => {
        // Arrange
        const invalidInputs = ["", "   ", "08123", "0215551234", "+14155552671", "abc"];

        // Act
        const results = invalidInputs.map((input) => NotificationPhoneNumber.create(input));

        // Assert
        expect(results.every((item) => item === null)).toBe(true);
    });
});