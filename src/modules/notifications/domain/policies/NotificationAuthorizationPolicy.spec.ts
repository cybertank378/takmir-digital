import { describe, expect, it } from "vitest";
import {
    canMutateNotification,
    canRestoreNotification,
    canSendWorkflowBlast,
    canViewNotification,
} from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";

describe("NotificationAuthorizationPolicy", () => {
    describe("canSendWorkflowBlast", () => {
        it("mengizinkan SUPER_ADMIN dan ADMIN_LTMNU mengirim workflow blast", () => {
            // Arrange
            const allowedRoles = ["SUPER_ADMIN", "ADMIN_LTMNU"] as const;

            // Act
            const results = allowedRoles.map((role) => canSendWorkflowBlast(role));

            // Assert
            expect(results).toEqual([true, true]);
        });

        it("menolak PENGURUS_MASJID mengirim workflow blast", () => {
            // Arrange
            const role = "PENGURUS_MASJID" as const;

            // Act
            const allowed = canSendWorkflowBlast(role);

            // Assert
            expect(allowed).toBe(false);
        });
    });

    describe("canViewNotification", () => {
        it("mengizinkan SUPER_ADMIN melihat notifikasi milik pengguna lain", () => {
            // Arrange
            const actorId = "admin-1";
            const ownerId = "user-2";

            // Act
            const allowed = canViewNotification(actorId, "SUPER_ADMIN", ownerId);

            // Assert
            expect(allowed).toBe(true);
        });

        it("mengizinkan pemilik notifikasi melihat notifikasinya sendiri", () => {
            // Arrange
            const userId = "user-1";

            // Act
            const allowedAdminLtmnu = canViewNotification(userId, "ADMIN_LTMNU", userId);
            const allowedPengurus = canViewNotification(userId, "PENGURUS_MASJID", userId);

            // Assert
            expect(allowedAdminLtmnu).toBe(true);
            expect(allowedPengurus).toBe(true);
        });

        it("menolak ADMIN_LTMNU atau PENGURUS_MASJID melihat notifikasi milik pengguna lain", () => {
            // Arrange
            const actorId = "user-1";
            const ownerId = "user-2";

            // Act
            const allowedAdminLtmnu = canViewNotification(actorId, "ADMIN_LTMNU", ownerId);
            const allowedPengurus = canViewNotification(actorId, "PENGURUS_MASJID", ownerId);

            // Assert
            expect(allowedAdminLtmnu).toBe(false);
            expect(allowedPengurus).toBe(false);
        });
    });

    describe("canMutateNotification dan canRestoreNotification", () => {
        it("mengizinkan SUPER_ADMIN dan pemilik notifikasi melakukan mutasi serta restore", () => {
            // Arrange
            const ownerId = "user-1";

            // Act
            const superAdminMutate = canMutateNotification("super-1", "SUPER_ADMIN", ownerId);
            const ownerMutate = canMutateNotification(ownerId, "PENGURUS_MASJID", ownerId);
            const superAdminRestore = canRestoreNotification("super-1", "SUPER_ADMIN", ownerId);
            const ownerRestore = canRestoreNotification(ownerId, "ADMIN_LTMNU", ownerId);

            // Assert
            expect(superAdminMutate).toBe(true);
            expect(ownerMutate).toBe(true);
            expect(superAdminRestore).toBe(true);
            expect(ownerRestore).toBe(true);
        });

        it("menolak pengguna non-SUPER_ADMIN mengubah atau merestore notifikasi milik pengguna lain", () => {
            // Arrange
            const actorId = "user-1";
            const ownerId = "user-2";

            // Act
            const mutateDenied = canMutateNotification(actorId, "PENGURUS_MASJID", ownerId);
            const restoreDenied = canRestoreNotification(actorId, "ADMIN_LTMNU", ownerId);

            // Assert
            expect(mutateDenied).toBe(false);
            expect(restoreDenied).toBe(false);
        });
    });
});