import { describe, expect, it } from "vitest";
import { AccountStatus, UserRole } from "@/libs/enums";
import {
  adminCreateUserSchema,
  adminUpdateUserSchema,
} from "@/modules/users/infrastructure/validators/users.validator";

describe("users.validator districtCode conditional rules", () => {
  const validCreateBase = {
    name: "Admin Kecamatan",
    email: "admin.ciledug@ltmnu.or.id",
    username: "admin_ciledug",
    phone: "081234567890",
    password: "Password1!",
    status: AccountStatus.AKTIF,
  };

  it("rejects ADMIN_LTMNU creation when districtCode is missing or blank", () => {
    const missing = adminCreateUserSchema.safeParse({
      ...validCreateBase,
      role: UserRole.ADMIN_LTMNU,
    });
    expect(missing.success).toBe(false);
    if (!missing.success) {
      expect(missing.error.flatten().fieldErrors.districtCode).toBeTruthy();
    }

    const blank = adminCreateUserSchema.safeParse({
      ...validCreateBase,
      role: UserRole.ADMIN_LTMNU,
      districtCode: "   ",
    });
    expect(blank.success).toBe(false);
  });

  it("accepts ADMIN_LTMNU creation when districtCode is provided", () => {
    const parsed = adminCreateUserSchema.safeParse({
      ...validCreateBase,
      role: UserRole.ADMIN_LTMNU,
      districtCode: "367106",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.districtCode).toBe("367106");
    }
  });

  it("allows null or omitted districtCode for SUPER_ADMIN and PENGURUS_MASJID", () => {
    const superAdmin = adminCreateUserSchema.safeParse({
      ...validCreateBase,
      role: UserRole.SUPER_ADMIN,
      districtCode: null,
    });
    expect(superAdmin.success).toBe(true);

    const pengurus = adminCreateUserSchema.safeParse({
      ...validCreateBase,
      role: UserRole.PENGURUS_MASJID,
      mosqueId: "11111111-1111-4111-8111-111111111111",
    });
    expect(pengurus.success).toBe(true);
  });

  it("enforces districtCode on update only when role is ADMIN_LTMNU", () => {
    const invalidUpdate = adminUpdateUserSchema.safeParse({
      name: "Admin Kecamatan",
      role: UserRole.ADMIN_LTMNU,
      status: AccountStatus.AKTIF,
      districtCode: null,
    });
    expect(invalidUpdate.success).toBe(false);

    const validUpdate = adminUpdateUserSchema.safeParse({
      name: "Admin Kecamatan",
      role: UserRole.ADMIN_LTMNU,
      status: AccountStatus.AKTIF,
      districtCode: "367106",
    });
    expect(validUpdate.success).toBe(true);

    const superAdminUpdate = adminUpdateUserSchema.safeParse({
      name: "Super Admin",
      role: UserRole.SUPER_ADMIN,
      status: AccountStatus.AKTIF,
      districtCode: null,
    });
    expect(superAdminUpdate.success).toBe(true);
  });
});
