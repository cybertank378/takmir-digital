import { describe, expect, it } from "vitest";
import { UserEntity } from "@/modules/users/domain/entities/UserEntity";

describe("UserEntity", () => {
  const baseDate = new Date("2026-12-01T10:00:00Z");

  it("requires mosqueId when role is PENGURUS_MASJID", () => {
    // Act
    const invalid = UserEntity.create("u-1", {
      name: "Ahmad",
      email: "ahmad@masjid.or.id",
      username: "ahmad",
      phone: "081234567890",
      passwordHash: "$argon2id$hash",
      role: "PENGURUS_MASJID",
      status: "AKTIF",
      sessionVersion: 1,
      mosqueId: null,
      mosqueName: null,
      emailVerifiedAt: baseDate,
      lastLoginAt: null,
      createdAt: baseDate,
      updatedAt: baseDate,
    });

    // Assert
    expect(invalid.ok).toBe(false);
  });

  it("increments sessionVersion on password reset and deactivation", () => {
    // Arrange
    const created = UserEntity.create("u-2", {
      name: "Budi",
      email: "budi@ltmnu.or.id",
      username: "budi_admin",
      phone: null,
      passwordHash: "$argon2id$old",
      role: "ADMIN_LTMNU",
      status: "AKTIF",
      sessionVersion: 1,
      mosqueId: null,
      mosqueName: null,
      districtCode: "367106",
      emailVerifiedAt: baseDate,
      lastLoginAt: null,
      createdAt: baseDate,
      updatedAt: baseDate,
    });
    if (!created.ok) {
      throw new Error("Unexpected failure");
    }

    // Act
    const afterReset = created.value.resetPassword("$argon2id$new", baseDate);
    const afterDeactivate = afterReset.adminUpdate(
      {
        name: "Budi",
        phone: null,
        role: "ADMIN_LTMNU",
        status: "NONAKTIF",
        mosqueId: null,
        districtCode: "367106",
      },
      baseDate,
    );

    // Assert
    expect(afterReset.phone).toBeNull();
    expect(afterReset.mosqueName).toBeNull();
    expect(afterReset.emailVerifiedAt).toEqual(baseDate);
    expect(afterReset.lastLoginAt).toBeNull();
    expect(afterReset.createdAt).toEqual(baseDate);
    expect(afterReset.updatedAt).toEqual(baseDate);
    expect(afterReset.sessionVersion).toBe(2);
    expect(afterReset.passwordHash).toBe("$argon2id$new");
    expect(afterDeactivate.ok).toBe(true);
    if (afterDeactivate.ok) {
      expect(afterDeactivate.value.sessionVersion).toBe(3);
      expect(afterDeactivate.value.isActive()).toBe(false);
    }
  });

  it("prevents self-deletion and allows deleting another user", () => {
    // Arrange
    const created = UserEntity.create("u-3", {
      name: "Citra",
      email: "citra@ltmnu.or.id",
      username: "citra_admin",
      phone: null,
      passwordHash: "$argon2id$hash",
      role: "SUPER_ADMIN",
      status: "AKTIF",
      sessionVersion: 1,
      mosqueId: null,
      mosqueName: null,
      emailVerifiedAt: baseDate,
      lastLoginAt: null,
      createdAt: baseDate,
      updatedAt: baseDate,
    });
    if (!created.ok) {
      throw new Error("Unexpected failure");
    }

    // Act
    const selfDelete = created.value.ensureCanBeDeletedBy("u-3");
    const otherDelete = created.value.ensureCanBeDeletedBy("u-999");

    // Assert
    expect(selfDelete.ok).toBe(false);
    expect(otherDelete.ok).toBe(true);
  });
});
