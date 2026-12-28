import { describe, expect, it } from "vitest";
import { ForbiddenError, UnauthorizedError } from "@/core/errors/DomainError";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertDistrictScope,
  assertMosqueInAdminScope,
  assertMosqueOwnership,
  assertPermission,
  assertRole,
  resolveAdminDistrictScope,
} from "@/security/Permissions";

describe("Permissions RBAC helpers", () => {
  const superAdmin: AuthenticatedActor = {
    userId: "u-1",
    role: "SUPER_ADMIN",
    mosqueId: null,
    sessionVersion: 1,
    name: "Super Admin",
    email: "super@ltmnu.or.id",
  };

  const pengurus: AuthenticatedActor = {
    userId: "u-2",
    role: "PENGURUS_MASJID",
    mosqueId: "mosque-a",
    sessionVersion: 1,
    name: "Pengurus A",
    email: "pengurus@masjid.or.id",
  };

  it("rejects null actor with UnauthorizedError", () => {
    // Act
    const res = assertAuthenticated(null);

    // Assert
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toBeInstanceOf(UnauthorizedError);
    }
  });

  it("rejects unauthorized role with ForbiddenError", () => {
    // Act
    const res = assertRole(pengurus, ["SUPER_ADMIN"]);

    // Assert
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toBeInstanceOf(ForbiddenError);
    }
  });

  it("allows permitted role", () => {
    // Act
    const res = assertRole(superAdmin, ["SUPER_ADMIN"]);

    // Assert
    expect(res.ok).toBe(true);
  });

  it("enforces mosque ownership for PENGURUS_MASJID and allows admins", () => {
    // Act & Assert
    expect(assertMosqueOwnership(pengurus, "mosque-a").ok).toBe(true);
    const denied = assertMosqueOwnership(pengurus, "mosque-b");
    expect(denied.ok).toBe(false);
    if (!denied.ok) {
      expect(denied.error).toBeInstanceOf(ForbiddenError);
    }
    expect(assertMosqueOwnership(superAdmin, "mosque-b").ok).toBe(true);
  });

  it("enforces permission-based checks via assertPermission", () => {
    expect(assertPermission(null, "dashboard:view").ok).toBe(false);
    expect(assertPermission(superAdmin, "mosque:approve:final").ok).toBe(true);
    const denied = assertPermission(pengurus, "mosque:approve:final");
    expect(denied.ok).toBe(false);
    if (!denied.ok) {
      expect(denied.error).toBeInstanceOf(ForbiddenError);
    }
  });

  it("enforces district scoping for ADMIN_LTMNU and leaves SUPER_ADMIN unrestricted", () => {
    const adminCiledug: AuthenticatedActor = {
      userId: "u-3",
      role: "ADMIN_LTMNU",
      mosqueId: null,
      districtCode: "367106",
      sessionVersion: 1,
      name: "Admin Ciledug",
      email: "ciledug@ltmnu.or.id",
    };
    const adminUnassigned: AuthenticatedActor = {
      ...adminCiledug,
      userId: "u-4",
      districtCode: null,
    };

    expect(resolveAdminDistrictScope(superAdmin)).toEqual({ ok: true, value: undefined });
    expect(resolveAdminDistrictScope(adminCiledug)).toEqual({ ok: true, value: "367106" });
    const unassignedScope = resolveAdminDistrictScope(adminUnassigned);
    expect(unassignedScope.ok).toBe(false);
    if (!unassignedScope.ok) {
      expect(unassignedScope.error).toBeInstanceOf(ForbiddenError);
    }

    expect(assertDistrictScope(superAdmin, "367101").ok).toBe(true);
    expect(assertDistrictScope(adminCiledug, "367106").ok).toBe(true);
    const crossDistrict = assertDistrictScope(
      adminCiledug,
      "367101",
      "memulai pemeriksaan verifikasi masjid",
    );
    expect(crossDistrict.ok).toBe(false);
    if (!crossDistrict.ok) {
      expect(crossDistrict.error).toBeInstanceOf(ForbiddenError);
      expect(crossDistrict.error.message).toContain("memulai pemeriksaan verifikasi masjid");
    }
    expect(assertDistrictScope(adminUnassigned, "367106").ok).toBe(false);
  });

  it("enforces assertMosqueInAdminScope for ADMIN_LTMNU and leaves other roles unrestricted", () => {
    const adminCiledug: AuthenticatedActor = {
      userId: "u-3",
      role: "ADMIN_LTMNU",
      mosqueId: null,
      districtCode: "367106",
      sessionVersion: 1,
      name: "Admin Ciledug",
      email: "ciledug@ltmnu.or.id",
    };

    expect(assertMosqueInAdminScope(superAdmin, { districtCode: "367101" }).ok).toBe(true);
    expect(assertMosqueInAdminScope(adminCiledug, { districtCode: "367106" }).ok).toBe(true);

    const crossDistrict = assertMosqueInAdminScope(
      adminCiledug,
      { districtCode: "367101" },
      "mengajukan publikasi",
    );
    expect(crossDistrict.ok).toBe(false);
    if (!crossDistrict.ok) {
      expect(crossDistrict.error).toBeInstanceOf(ForbiddenError);
      expect(crossDistrict.error.statusCode).toBe(403);
      expect(crossDistrict.error.message).toContain("mengajukan publikasi");
    }
  });
});
