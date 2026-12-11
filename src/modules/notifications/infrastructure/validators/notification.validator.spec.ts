import { describe, expect, it } from "vitest";
import {
    createNotificationSchema,
    updateNotificationSchema,
} from "@/modules/notifications/infrastructure/validators/notification.validator";

describe("notification.validator", () => {
    it("meloloskan payload createNotificationSchema yang valid", () => {
        // Arrange
        const payload = {
            eventType: "SUBMISSION_CHANGED",
            title: "Perubahan Pengajuan Plang NU",
            message: "Pengurus masjid memperbarui data pengajuan plang.",
            actor: { id: "user-1", name: "Pengurus Masjid", role: "PENGURUS_MASJID" },
            target: {
                kind: "SUBMISSION",
                id: "sub-1",
                code: "REQ-001",
                name: "Masjid Jami Al Fattah",
                currentStatus: "DIAJUKAN",
            },
        };

        // Act
        const parsed = createNotificationSchema.safeParse(payload);

        // Assert
        expect(parsed.success).toBe(true);
    });

    it("menolak payload createNotificationSchema jika eventType atau title tidak valid", () => {
        // Arrange
        const invalidPayload = {
            eventType: "INVALID_EVENT",
            title: "ab",
            message: "ok",
            actor: { name: "" },
            target: { kind: "SUBMISSION", id: "", name: "" },
        };

        // Act
        const parsed = createNotificationSchema.safeParse(invalidPayload);

        // Assert
        expect(parsed.success).toBe(false);
    });

    it("memvalidasi payload updateNotificationSchema dengan benar", () => {
        // Arrange
        const validUpdate = {
            title: "Status Terkirim",
            status: "SENT_VIA_WS",
        };

        // Act
        const parsed = updateNotificationSchema.safeParse(validUpdate);

        // Assert
        expect(parsed.success).toBe(true);
    });
});