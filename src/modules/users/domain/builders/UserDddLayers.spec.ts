import { describe, expect, it, vi } from "vitest";
import { UserService } from "@/modules/users/application/services/UserService";
import { buildUserQuery } from "@/modules/users/domain/builders/UserQueryBuilder";
import { toPublicUserDTO } from "@/modules/users/domain/mappers/UserMapper";
import { authorizeUserManagement } from "@/modules/users/domain/policies/UserAuthorizationPolicy";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Users DDD Layers", () => {
  it("covers query builder, mapper, authorization policy, and service", async () => {
    expect(buildUserQuery()).toEqual({ search: undefined, role: undefined });
    expect(buildUserQuery({ search: " ali ", role: "ADMIN_LTMNU" })).toEqual({
      search: "ali",
      role: "ADMIN_LTMNU",
    });

    const mockUser = { toPublicDTO: () => ({ id: "u-1", name: "Ali" }) };
    expect(toPublicUserDTO(mockUser as never)).toEqual({
      id: "u-1",
      name: "Ali",
    });

    const superAdmin: AuthenticatedActor = {
      userId: "s-1",
      role: "SUPER_ADMIN",
      mosqueId: null,
      sessionVersion: 1,
      name: "Super",
      email: "s@ltmnu.id",
    };
    const admin: AuthenticatedActor = {
      ...superAdmin,
      role: "ADMIN_LTMNU",
    };
    expect(authorizeUserManagement(superAdmin).ok).toBe(true);
    expect(authorizeUserManagement(admin).ok).toBe(false);

    const dashUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const createUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const updateUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const deleteUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const service = new UserService(
      dashUc as never,
      createUc as never,
      updateUc as never,
      deleteUc as never,
    );
    const meta = { ipAddress: null, userAgent: null };

    await service.getDashboard(superAdmin);
    await service.createAccount(superAdmin, {} as never, meta);
    await service.updateAccount(superAdmin, {} as never, meta);
    await service.deleteAccount(superAdmin, { userId: "u-1" }, meta);

    expect(dashUc.execute).toHaveBeenCalledOnce();
    expect(createUc.execute).toHaveBeenCalledOnce();
    expect(updateUc.execute).toHaveBeenCalledOnce();
    expect(deleteUc.execute).toHaveBeenCalledOnce();
  });
});
