import { describe, expect, it, vi } from "vitest";
import { BrandingRequestService } from "@/modules/branding-requests/application/services/BrandingRequestService";
import { buildBrandingRequestQuery } from "@/modules/branding-requests/domain/builders/BrandingRequestQueryBuilder";
import { toBrandingRequestDTO } from "@/modules/branding-requests/domain/mappers/BrandingRequestMapper";
import {
  authorizeBrandingProcessing,
  authorizeBrandingSubmission,
} from "@/modules/branding-requests/domain/policies/BrandingRequestAuthorizationPolicy";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("BrandingRequests DDD Layers", () => {
  it("covers query builder, mapper, authorization policies, and service", async () => {
    expect(buildBrandingRequestQuery()).toEqual({
      mosqueId: undefined,
      status: undefined,
    });
    expect(buildBrandingRequestQuery({ mosqueId: " m-1 ", status: "DIAJUKAN" })).toEqual({
      mosqueId: "m-1",
      status: "DIAJUKAN",
    });

    const entity = { toDTO: () => ({ id: "br-1" }) };
    expect(toBrandingRequestDTO(entity as never)).toEqual({ id: "br-1" });

    const pengurus: AuthenticatedActor = {
      userId: "u-1",
      role: "PENGURUS_MASJID",
      mosqueId: "m-1",
      sessionVersion: 1,
      name: "P",
      email: "p@m.id",
    };
    const admin: AuthenticatedActor = {
      ...pengurus,
      role: "ADMIN_LTMNU",
      mosqueId: null,
    };

    expect(authorizeBrandingSubmission(pengurus, "m-1").ok).toBe(true);
    expect(authorizeBrandingSubmission(pengurus, "m-2").ok).toBe(false);
    expect(authorizeBrandingProcessing(admin).ok).toBe(true);
    expect(authorizeBrandingProcessing(pengurus).ok).toBe(false);

    const listUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const subUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const procUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const service = new BrandingRequestService(listUc as never, subUc as never, procUc as never);
    const meta = { ipAddress: null, userAgent: null };

    await service.list(pengurus, "m-1");
    await service.submit(pengurus, { mosqueId: "m-1", type: "QR_CODE_LTMNU", notes: null }, meta);
    await service.process(
      admin,
      { requestId: "br-1", status: "SELESAI", adminNotes: "Siap" },
      meta,
    );

    expect(listUc.execute).toHaveBeenCalledOnce();
    expect(subUc.execute).toHaveBeenCalledOnce();
    expect(procUc.execute).toHaveBeenCalledOnce();
  });
});
