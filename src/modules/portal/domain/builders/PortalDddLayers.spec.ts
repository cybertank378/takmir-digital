import { describe, expect, it, vi } from "vitest";
import { PortalService } from "@/modules/portal/application/services/PortalService";
import { buildPortalDirectoryQuery } from "@/modules/portal/domain/builders/PortalQueryBuilder";
import { mapCandidateToPublicMosqueDTO } from "@/modules/portal/domain/mappers/PortalMapper";
import { canExposeInPublicPortal } from "@/modules/portal/domain/policies/PortalAuthorizationPolicy";

describe("Portal DDD Layers (QueryBuilder, Mapper, AuthorizationPolicy, Service)", () => {
  it("builds normalized directory queries and evaluates public exposure policy", () => {
    expect(buildPortalDirectoryQuery()).toEqual({
      search: undefined,
      districtCode: undefined,
      type: undefined,
    });
    expect(
      buildPortalDirectoryQuery({
        search: "  Agung ",
        districtCode: " 367101 ",
        type: "MASJID",
      }),
    ).toEqual({
      search: "Agung",
      districtCode: "367101",
      type: "MASJID",
    });

    expect(
      canExposeInPublicPortal({
        verificationStatus: "TERVERIFIKASI",
        publicationStatus: "DISETUJUI",
      }),
    ).toBe(true);
    expect(
      canExposeInPublicPortal({
        verificationStatus: "DRAFT",
        publicationStatus: "DISETUJUI",
      }),
    ).toBe(false);
  });

  it("maps raw candidate to PublicMosqueDTO and delegates PortalService", async () => {
    const dto = mapCandidateToPublicMosqueDTO({
      id: "m-1",
      ltmnuCode: "LTMNU-1",
      name: "Masjid Test",
      popularName: null,
      type: "MASJID",
      districtCode: "367101",
      districtName: "Tangerang",
      subDistrictCode: "36710101",
      subDistrictName: "Sukasari",
      fullAddress: "Jl. Test",
      typology: null,
      capacity: 100,
      keNuanIdentity: null,
      latitude: -6.17,
      longitude: 106.63,
      completionPercentage: 100,
      verifiedAt: null,
      publishedAt: null,
    });
    expect(dto.name).toBe("Masjid Test");

    const getDash = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const getDir = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const exportCsv = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const getProfile = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const getDoc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const service = new PortalService(
      getDash as never,
      getDir as never,
      exportCsv as never,
      getProfile as never,
      getDoc as never,
    );

    await service.getDashboard();
    await service.getDirectory();
    await service.exportDirectoryCsv();
    await service.getMosqueProfile({ ltmnuCode: "LTMNU-1", baseUrl: "https://takmirdigital.id" });
    await service.getPublicDocument({ documentId: "doc-1" });

    expect(getDash.execute).toHaveBeenCalledOnce();
    expect(getDir.execute).toHaveBeenCalledWith({});
    expect(exportCsv.execute).toHaveBeenCalledWith({});
    expect(getProfile.execute).toHaveBeenCalledWith({
      ltmnuCode: "LTMNU-1",
      baseUrl: "https://takmirdigital.id",
    });
    expect(getDoc.execute).toHaveBeenCalledWith({ documentId: "doc-1" });
  });
});
