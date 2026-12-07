import { describe, expect, it } from "vitest";
import { ExportPublicDirectoryCsvUseCase } from "@/modules/portal/application/usecases/ExportPublicDirectoryCsvUseCase";
import { GetPublicDashboardUseCase } from "@/modules/portal/application/usecases/GetPublicDashboardUseCase";
import { GetPublicDirectoryUseCase } from "@/modules/portal/application/usecases/GetPublicDirectoryUseCase";
import type { PublicPortalRepositoryPort } from "@/modules/portal/domain/interfaces/PublicPortalRepositoryPort";
import type { RawPublicMosqueCandidate } from "@/modules/portal/domain/utils/portalSanitizers";

describe("Portal Use Cases (Public Directory, Dashboard, CSV Export & Privacy)", () => {
  const buildCandidate = (
    overrides: Partial<RawPublicMosqueCandidate> & Record<string, unknown> = {},
  ): RawPublicMosqueCandidate =>
    ({
      id: "m-1",
      ltmnuCode: "LTMNU-001",
      name: "Masjid Agung Al-Ittihad",
      popularName: "Masjid Agung",
      type: "MASJID",
      districtCode: "367101",
      districtName: "Tangerang",
      subDistrictCode: "36710101",
      subDistrictName: "Sukasari",
      fullAddress: "Jl. Kisamaun No. 1",
      typology: "Masjid Agung",
      capacity: 2500,
      keNuanIdentity: "Kultural NU",
      latitude: -6.1783,
      longitude: 106.6319,
      completionPercentage: 100,
      verifiedAt: new Date("2026-01-10T00:00:00Z"),
      publishedAt: new Date("2026-01-11T00:00:00Z"),
      verificationStatus: "TERVERIFIKASI",
      publicationStatus: "DISETUJUI",
      // Simulated accidental PII fields that must be stripped
      noHp: "081234567890",
      email: "admin@masjid.or.id",
      nik: "3671010101010001",
      passwordHash: "$argon2id$hash",
      catatanAdmin: "Catatan rahasia admin",
      ...overrides,
    }) as RawPublicMosqueCandidate;

  const setup = (candidates: RawPublicMosqueCandidate[]) => {
    const repo: PublicPortalRepositoryPort = {
      async getPublicDashboardAggregate() {
        return {
          totalPublishedMosques: 1,
          totalPublishedMushollas: 0,
          totalVerifiedEntities: 1,
          totalDraftEntities: 2,
          totalActiveTakmirs: 15,
          totalInactiveTakmirs: 3,
          averageCompletionPercentage: 85,
          districtRecaps: [
            {
              districtCode: "367101",
              districtName: "Tangerang",
              totalMosques: 2,
              verifiedMosques: 1,
              totalMushollas: 1,
              verifiedMushollas: 0,
              publishedCount: 1,
              averageCompletionPercentage: 85,
            },
          ],
          statusDistribution: [
            { status: "TERVERIFIKASI", label: "Terverifikasi", count: 1 },
            { status: "DRAFT", label: "Draft", count: 2 },
          ],
          mapCandidates: candidates,
        };
      },
      async listPublicDirectoryCandidates() {
        return candidates;
      },
    };

    const getDashboard = new GetPublicDashboardUseCase(repo);
    const getDirectory = new GetPublicDirectoryUseCase(repo);
    const exportCsv = new ExportPublicDirectoryCsvUseCase(getDirectory);
    return { getDashboard, getDirectory, exportCsv };
  };

  it("excludes DRAFT, DITOLAK, or non-DISETUJUI mosques and strips all PII fields", async () => {
    const { getDirectory } = setup([
      buildCandidate({ id: "pub-1", name: "Masjid Terpublikasi" }),
      buildCandidate({
        id: "draft-1",
        name: "Masjid Draft",
        verificationStatus: "DRAFT",
        publicationStatus: "BELUM_DIAJUKAN",
      }),
      buildCandidate({
        id: "unpub-1",
        name: "Masjid Belum Tayang",
        verificationStatus: "TERVERIFIKASI",
        publicationStatus: "MENUNGGU_PERSETUJUAN",
      }),
      buildCandidate({
        id: "rej-1",
        name: "Masjid Ditolak",
        verificationStatus: "DITOLAK",
        publicationStatus: "DITOLAK",
      }),
    ]);

    const res = await getDirectory.execute({ search: "Masjid" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.value).toHaveLength(1);
    const first = res.value[0];
    expect(first?.id).toBe("pub-1");

    // Privacy Leak Check
    const serialized = JSON.stringify(first);
    expect(serialized).not.toContain("noHp");
    expect(serialized).not.toContain("email");
    expect(serialized).not.toContain("nik");
    expect(serialized).not.toContain("passwordHash");
    expect(serialized).not.toContain("catatanAdmin");
  });

  it("filters invalid coordinates (0,0), NaN, null, and out-of-range in dashboard mapPoints", async () => {
    const { getDashboard } = setup([
      buildCandidate({ id: "valid-1", latitude: -6.1783, longitude: 106.6319 }),
      buildCandidate({ id: "zero-1", latitude: 0, longitude: 0 }),
      buildCandidate({ id: "nan-1", latitude: Number.NaN, longitude: 106.6 }),
      buildCandidate({ id: "null-1", latitude: null, longitude: null }),
      buildCandidate({ id: "oob-1", latitude: 95, longitude: 200 }),
      buildCandidate({
        id: "draft-coord",
        verificationStatus: "DRAFT",
        latitude: -6.2,
        longitude: 106.7,
      }),
      buildCandidate({
        id: "unpub-coord",
        publicationStatus: "DITOLAK",
        latitude: -6.2,
        longitude: 106.7,
      }),
    ]);

    const res = await getDashboard.execute();
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.value.mapPoints).toHaveLength(1);
    expect(res.value.mapPoints[0]?.id).toBe("valid-1");
    expect(res.value.summary.totalPublishedMosques).toBe(1);
    expect(res.value.summary.totalActiveTakmirs).toBe(15);
  });

  it("exports UTF-8 BOM semicolon-delimited CSV and neutralizes formula injection (=, +, -, @)", async () => {
    const { exportCsv } = setup([
      buildCandidate({
        id: "inj-1",
        name: "=CMD('calc')",
        fullAddress: "+SUM(A1:A5)",
        typology: "-10+20",
        keNuanIdentity: '@HYPERLINK("http://evil")',
        capacity: null,
        latitude: null,
        longitude: null,
      }),
    ]);

    const res = await exportCsv.execute({});
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.value.startsWith("\uFEFF")).toBe(true);
    const lines = res.value.slice(1).split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("Kode LTMNU;Nama Tempat Ibadah");
    expect(lines[1]).toContain("'=CMD('calc')");
    expect(lines[1]).toContain("'+SUM(A1:A5)");
    expect(lines[1]).toContain("'-10+20");
    expect(lines[1]).toContain("'@HYPERLINK(");
  });
});
