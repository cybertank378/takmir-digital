import { describe, expect, it, vi } from "vitest";
import { AuthService } from "@/modules/auth/application/services/AuthService";
import { buildAuthIdentifierQuery } from "@/modules/auth/domain/builders/AuthQueryBuilder";
import { toSessionTokenPayload } from "@/modules/auth/domain/mappers/AuthMapper";
import { authorizeAuthenticatedSession } from "@/modules/auth/domain/policies/AuthAuthorizationPolicy";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Auth DDD Layers", () => {
  it("covers query builder, mapper, policy, and AuthService facade", async () => {
    expect(buildAuthIdentifierQuery("  Admin@Test.ID ")).toEqual({
      normalizedIdentifier: "admin@test.id",
    });

    expect(
      toSessionTokenPayload({
        id: "u-1",
        role: "ADMIN_LTMNU",
        mosqueId: null,
        sessionVersion: 2,
      }),
    ).toEqual({
      userId: "u-1",
      role: "ADMIN_LTMNU",
      mosqueId: null,
      sessionVersion: 2,
    });

    const actor: AuthenticatedActor = {
      userId: "u-1",
      role: "ADMIN_LTMNU",
      mosqueId: null,
      sessionVersion: 2,
      name: "Admin",
      email: "a@id",
    };
    expect(authorizeAuthenticatedSession(actor).ok).toBe(true);
    expect(authorizeAuthenticatedSession(null).ok).toBe(false);

    const mockUc = () => ({ execute: vi.fn().mockResolvedValue({ ok: true }) });
    const loginUc = mockUc();
    const logoutUc = mockUc();
    const regUc = mockUc();
    const verifyUc = mockUc();
    const forgotUc = mockUc();
    const resetUc = mockUc();
    const service = new AuthService(
      loginUc as never,
      logoutUc as never,
      regUc as never,
      verifyUc as never,
      forgotUc as never,
      resetUc as never,
    );
    const meta = { ipAddress: null, userAgent: null };

    await service.login({ identifier: "a", password: "b" }, meta);
    await service.logout(actor, meta);
    await service.register({} as never, meta);
    await service.verifyEmail({ email: "a@b.c", otp: "123456" }, meta);
    await service.requestPasswordReset("a@b.c", meta);
    await service.resetPassword({} as never, meta);

    expect(loginUc.execute).toHaveBeenCalledOnce();
    expect(logoutUc.execute).toHaveBeenCalledOnce();
    expect(regUc.execute).toHaveBeenCalledOnce();
    expect(verifyUc.execute).toHaveBeenCalledOnce();
    expect(forgotUc.execute).toHaveBeenCalledOnce();
    expect(resetUc.execute).toHaveBeenCalledOnce();
  });
});
