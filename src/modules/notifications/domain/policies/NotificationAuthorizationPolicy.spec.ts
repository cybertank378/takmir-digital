import { describe, expect, it } from "vitest";
import { UserRole } from "@/libs/enums";
import { NotificationAuthorizationPolicy } from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";

describe("NotificationAuthorizationPolicy", () => {
    it("mengizinkan SUPER_ADMIN dan ADMIN_LTMNU untuk membaca dan mengelola notifikasi", () => {
        // Arrange
        const policy = new NotificationAuthorizationPolicy();

        // Act
        const superAdminRead = policy.canRead(UserRole.SUPER_ADMIN);
        const superAdminManage = policy.canManage(UserRole.SUPER_ADMIN);
        const ltmnuRead = policy.canRead(UserRole.ADMIN_LTMNU);
        const ltmnuManage = policy.canManage(UserRole.ADMIN_LTMNU);

        // Assert
        expect(superAdminRead).toBe(true);
        expect(superAdminManage).toBe(true);
        expect(ltmnuRead).toBe(true);
        expect(ltmnuManage).toBe(true);
    });

    it("membatasi penghapusan atau pemulihan hanya untuk SUPER_ADMIN", () => {
        // Arrange
        const policy = new NotificationAuthorizationPolicy();

        // Act
        const superAdminDelete = policy.canDeleteOrRestore(UserRole.SUPER_ADMIN);
        const ltmnuDelete = policy.canDeleteOrRestore(UserRole.ADMIN_LTMNU);

        // Assert
        expect(superAdminDelete).toBe(true);
        expect(ltmnuDelete).toBe(false);
    });

    it("menolak akses baca dan kelola untuk PENGURUS_MASJID", () => {
        // Arrange
        const policy = new NotificationAuthorizationPolicy();

        // Act
        const canRead = policy.canRead(UserRole.PENGURUS_MASJID);
        const canManage = policy.canManage(UserRole.PENGURUS_MASJID);
        const canDelete = policy.canDeleteOrRestore(UserRole.PENGURUS_MASJID);

        // Assert
        expect(canRead).toBe(false);
        expect(canManage).toBe(false);
        expect(canDelete).toBe(false);
    });
});