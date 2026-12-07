import { describe, expect, it, vi } from "vitest";
import { MosqueService } from "@/modules/mosques/application/services/MosqueService";
import { buildMosqueAdminQuery } from "@/modules/mosques/domain/builders/MosqueQueryBuilder";
import { toMosqueProfileDTO } from "@/modules/mosques/domain/mappers/MosqueMapper";
import {
  authorizeAdminReview,
  authorizeMosqueProfileAccess,
  authorizeSuperAdminDecision,
} from "@/modules/mosques/domain/policies/MosqueAuthorizationPolicy";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Mosques DDD Layers", () => {
  it("covers query builder, mapper, authorization policies, and service", async () => {
    expect(buildMosqueAdminQuery()).toEqual({
      search: undefined,
      districtCode: undefined,
      verificationStatus: undefined,
      publicationStatus: undefined,
    });
    expect(
      buildMosqueAdminQuery({
        search: " Agung ",
        districtCode: " 367101 ",
        verificationStatus: "DIAJUKAN",
      }),
    ).toEqual({
      search: "Agung",
      districtCode: "367101",
      verificationStatus: "DIAJUKAN",
      publicationStatus: undefined,
    });

    const mockEntity = { toProfileDTO: () => ({ id: "m-1" }) };
    expect(toMosqueProfileDTO(mockEntity as never)).toEqual({ id: "m-1" });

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
    const superAdmin: AuthenticatedActor = {
      ...pengurus,
      role: "SUPER_ADMIN",
      mosqueId: null,
    };

    expect(authorizeMosqueProfileAccess(pengurus, "m-1").ok).toBe(true);
    expect(authorizeMosqueProfileAccess(pengurus, "m-2").ok).toBe(false);
    expect(authorizeAdminReview(admin).ok).toBe(true);
    expect(authorizeAdminReview(pengurus).ok).toBe(false);
    expect(authorizeSuperAdminDecision(superAdmin).ok).toBe(true);
    expect(authorizeSuperAdminDecision(admin).ok).toBe(false);

    const getUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const listUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const diffUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const service = new MosqueService(getUc as never, listUc as never, diffUc as never);

    await service.getProfile(pengurus, "m-1");
    await service.listForAdmin(admin);
    await service.getVersionDiff(admin, "m-1");

    expect(getUc.execute).toHaveBeenCalledOnce();
    expect(listUc.execute).toHaveBeenCalledOnce();
    expect(diffUc.execute).toHaveBeenCalledOnce();
  });
});
