import { describe, expect, it } from "vitest";
import { ForbiddenError, UnauthorizedError } from "@/core/errors/DomainError";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
  assertPermission,
  assertRole,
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
});
