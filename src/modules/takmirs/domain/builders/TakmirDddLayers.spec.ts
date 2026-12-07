import { describe, expect, it, vi } from "vitest";
import { TakmirService } from "@/modules/takmirs/application/services/TakmirService";
import { buildTakmirQuery } from "@/modules/takmirs/domain/builders/TakmirQueryBuilder";
import { toTakmirDTO, toTakmirNuAmanahDTO } from "@/modules/takmirs/domain/mappers/TakmirMapper";
import { authorizeTakmirAccess } from "@/modules/takmirs/domain/policies/TakmirAuthorizationPolicy";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Takmirs DDD Layers", () => {
  it("covers query builder, mappers, authorization policy, and service", async () => {
    expect(buildTakmirQuery(" m-1 ")).toEqual({ mosqueId: "m-1" });

    const mockTakmir = { toDTO: () => ({ id: "t-1" }) };
    const mockAmanah = {
      id: "a-1",
      takmirId: "t-1",
      takmirName: "Takmir A",
      orgType: "NU" as const,
      orgName: "PCNU",
      orgLevel: "Cabang",
      position: "Sekretaris",
      servicePeriod: "2026-2031",
      notes: null,
    };
    expect(toTakmirDTO(mockTakmir as never)).toEqual({ id: "t-1" });
    expect(toTakmirNuAmanahDTO(mockAmanah)).toEqual(mockAmanah);

    const pengurus: AuthenticatedActor = {
      userId: "u-1",
      role: "PENGURUS_MASJID",
      mosqueId: "m-1",
      sessionVersion: 1,
      name: "P",
      email: "p@m.id",
    };
    expect(authorizeTakmirAccess(pengurus, "m-1").ok).toBe(true);
    expect(authorizeTakmirAccess(pengurus, "m-2").ok).toBe(false);

    const listT = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const listA = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const toggleUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const delUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const service = new TakmirService(
      listT as never,
      listA as never,
      toggleUc as never,
      delUc as never,
    );
    const meta = { ipAddress: null, userAgent: null };

    await service.listTakmirs(pengurus, "m-1");
    await service.listNuAmanah(pengurus, "m-1");
    await service.toggleStatus(pengurus, "t-1", meta);
    await service.softDelete(pengurus, "t-1", meta);

    expect(listT.execute).toHaveBeenCalledOnce();
    expect(listA.execute).toHaveBeenCalledOnce();
    expect(toggleUc.execute).toHaveBeenCalledOnce();
    expect(delUc.execute).toHaveBeenCalledOnce();
  });
});
