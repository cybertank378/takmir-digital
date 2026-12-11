import { describe, expect, it } from "vitest";
import { NotificationCode } from "@/modules/notifications/domain/value-objects/NotificationCode";

describe("NotificationCode", () => {
    it("menghasilkan kode otomatis berawalan NTF- ketika input kosong", () => {
        // Arrange
        const rawCode = undefined;

        // Act
        const code = NotificationCode.create(rawCode);

        // Assert
        expect(code.toString()).toMatch(/^NTF-[A-Z0-9]{8}$/);
    });

    it("menormalkan huruf besar dan spasi pada kode kustom yang valid", () => {
        // Arrange
        const rawCode = "  ntf-2026-001  ";

        // Act
        const code = NotificationCode.create(rawCode);

        // Assert
        expect(code.toString()).toBe("NTF-2026-001");
    });

    it("melempar error jika format kode tidak sesuai awalan NTF-", () => {
        // Arrange
        const invalidCode = "INVALID-123";

        // Act & Assert
        expect(() => NotificationCode.create(invalidCode)).toThrow(
            "Format kode notifikasi tidak valid. Gunakan awalan NTF-.",
        );
    });
});