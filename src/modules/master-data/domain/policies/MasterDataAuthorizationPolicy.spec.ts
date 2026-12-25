import { describe, expect, it } from "vitest";
import { UserRole } from "@/libs/enums";
import {
  authorizeMasterDataRead,
  authorizeMasterDataWrite,
  canModify,
  canRead,
} from "@/modules/master-data/domain/policies/MasterDataAuthorizationPolicy";
import type { AuthenticatedActor } from "@/security/Permissions";

function makeActor(role: UserRole): AuthenticatedActor {
  return {
    userId: `user-${role.toLowerCase()}`,
    role,
    mosqueId: role === UserRole.PENGURUS_MASJID ? "mosque-1" : null,
    sessionVersion: 1,
    name: role,
    email: `${role.toLowerCase()}@ltmnu.or.id`,
  };
}

describe("MasterDataAuthorizationPolicy", () => {
  it("allows only SUPER_ADMIN in canModify(role)", () => {
    expect(canModify(UserRole.SUPER_ADMIN)).toBe(true);
    expect(canModify(UserRole.ADMIN_LTMNU)).toBe(false);
    expect(canModify(UserRole.PENGURUS_MASJID)).toBe(false);
  });

  it("allows SUPER_ADMIN and ADMIN_LTMNU in canRead(role)", () => {
    expect(canRead(UserRole.SUPER_ADMIN)).toBe(true);
    expect(canRead(UserRole.ADMIN_LTMNU)).toBe(true);
    expect(canRead(UserRole.PENGURUS_MASJID)).toBe(false);
  });

  it("authorizes SUPER_ADMIN for both read and write", () => {
    const actor = makeActor(UserRole.SUPER_ADMIN);
    expect(authorizeMasterDataRead(actor).ok).toBe(true);
    expect(authorizeMasterDataWrite(actor).ok).toBe(true);
  });

  it("allows ADMIN_LTMNU to read but rejects write with 403 FORBIDDEN", () => {
    const actor = makeActor(UserRole.ADMIN_LTMNU);
    expect(authorizeMasterDataRead(actor).ok).toBe(true);

    const writeResult = authorizeMasterDataWrite(actor);
    expect(writeResult.ok).toBe(false);
    if (!writeResult.ok) {
      expect(writeResult.error.code).toBe("FORBIDDEN");
      expect(writeResult.error.statusCode).toBe(403);
    }
  });

  it("rejects PENGURUS_MASJID for both read and write with 403 FORBIDDEN", () => {
    const actor = makeActor(UserRole.PENGURUS_MASJID);
    const readResult = authorizeMasterDataRead(actor);
    expect(readResult.ok).toBe(false);
    if (!readResult.ok) {
      expect(readResult.error.code).toBe("FORBIDDEN");
      expect(readResult.error.statusCode).toBe(403);
    }

    const writeResult = authorizeMasterDataWrite(actor);
    expect(writeResult.ok).toBe(false);
    if (!writeResult.ok) {
      expect(writeResult.error.code).toBe("FORBIDDEN");
      expect(writeResult.error.statusCode).toBe(403);
    }
  });

  it("rejects unauthenticated actor with 401 UNAUTHORIZED", () => {
    const readResult = authorizeMasterDataRead(null);
    expect(readResult.ok).toBe(false);
    if (!readResult.ok) {
      expect(readResult.error.code).toBe("UNAUTHORIZED");
      expect(readResult.error.statusCode).toBe(401);
    }

    const writeResult = authorizeMasterDataWrite(null);
    expect(writeResult.ok).toBe(false);
    if (!writeResult.ok) {
      expect(writeResult.error.code).toBe("UNAUTHORIZED");
      expect(writeResult.error.statusCode).toBe(401);
    }
  });
});
