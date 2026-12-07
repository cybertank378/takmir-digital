import { describe, expect, it, vi } from "vitest";
import { FacilityService } from "@/modules/facilities/application/services/FacilityService";
import { buildFacilityQuery } from "@/modules/facilities/domain/builders/FacilityQueryBuilder";
import { toFacilityDTO } from "@/modules/facilities/domain/mappers/FacilityMapper";
import { authorizeFacilityAccess } from "@/modules/facilities/domain/policies/FacilityAuthorizationPolicy";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Facilities DDD Layers", () => {
  it("covers query builder, mapper, authorization policy, and service", async () => {
    expect(buildFacilityQuery()).toEqual({
      category: undefined,
      unit: undefined,
      search: undefined,
    });
    expect(
      buildFacilityQuery({
        category: " Ibadah ",
        unit: " Unit ",
        search: " Karpet ",
      }),
    ).toEqual({
      category: "Ibadah",
      unit: "Unit",
      search: "Karpet",
    });

    const mockEntity = { toDTO: () => ({ id: "f-1", name: "Karpet" }) };
    expect(toFacilityDTO(mockEntity as never)).toEqual({
      id: "f-1",
      name: "Karpet",
    });

    const pengurus: AuthenticatedActor = {
      userId: "u-1",
      role: "PENGURUS_MASJID",
      mosqueId: "m-1",
      sessionVersion: 1,
      name: "P",
      email: "p@m.id",
    };
    expect(authorizeFacilityAccess(pengurus, "m-1").ok).toBe(true);
    expect(authorizeFacilityAccess(pengurus, "m-2").ok).toBe(false);

    const initUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const listUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const upsertUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const delUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const service = new FacilityService(
      initUc as never,
      listUc as never,
      upsertUc as never,
      delUc as never,
    );
    const meta = { ipAddress: null, userAgent: null };

    await service.initializeDefaults(pengurus, "m-1", meta);
    await service.list(pengurus, { mosqueId: "m-1" });
    await service.upsert(pengurus, {} as never, meta);
    await service.softDelete(pengurus, "f-1", meta);

    expect(initUc.execute).toHaveBeenCalledOnce();
    expect(listUc.execute).toHaveBeenCalledOnce();
    expect(upsertUc.execute).toHaveBeenCalledOnce();
    expect(delUc.execute).toHaveBeenCalledOnce();
  });
});
