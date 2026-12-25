import "dotenv/config";
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/libs/prisma";
import { PrismaPublicPortalQueryAdapter } from "@/modules/portal/infrastructure/repo/PrismaPublicPortalQueryAdapter";

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabaseUrl)("PrismaPublicPortalQueryAdapter (Integration)", () => {
  const createdMosqueIds: string[] = [];

  afterAll(async () => {
    if (createdMosqueIds.length > 0) {
      await prisma.mosque.deleteMany({
        where: { id: { in: createdMosqueIds } },
      });
    }
  });

  it("queries only TERVERIFIKASI & DISETUJUI mosques for public directory without PII", async () => {
    const subDistrict = await prisma.subDistrict.findFirst({
      select: { code: true, districtCode: true },
    });
    if (!subDistrict) {
      throw new Error("Master regions must be seeded before integration tests.");
    }

    const suffix = Date.now().toString();
    const pubMosque = await prisma.mosque.create({
      data: {
        ltmnuCode: `PUB-${suffix}`,
        name: `Masjid Publik ${suffix}`,
        type: "MASJID",
        districtCode: subDistrict.districtCode,
        subDistrictCode: subDistrict.code,
        fullAddress: "Jl. Publik No. 1",
        phone: "081299998888",
        email: "private-mosque@example.com",
        latitude: -6.1783,
        longitude: 106.6319,
        completionPercentage: 100,
        verificationStatus: "TERVERIFIKASI",
        publicationStatus: "DISETUJUI",
        publishedAt: new Date(),
      },
    });
    createdMosqueIds.push(pubMosque.id);

    const draftMosque = await prisma.mosque.create({
      data: {
        ltmnuCode: `DRF-${suffix}`,
        name: `Masjid Draft ${suffix}`,
        type: "MUSHOLLA",
        districtCode: subDistrict.districtCode,
        subDistrictCode: subDistrict.code,
        fullAddress: "Jl. Draft No. 2",
        verificationStatus: "DRAFT",
        publicationStatus: "BELUM_DIAJUKAN",
      },
    });
    createdMosqueIds.push(draftMosque.id);

    const adapter = new PrismaPublicPortalQueryAdapter();
    const directory = await adapter.listPublicDirectoryCandidates({
      search: suffix,
    });

    expect(directory).toHaveLength(1);
    const first = directory[0];
    expect(first?.id).toBe(pubMosque.id);
    expect("phone" in (first ?? {})).toBe(false);
    expect("email" in (first ?? {})).toBe(false);

    const dashboard = await adapter.getPublicDashboardAggregate();
    expect(dashboard.districtRecaps.length).toBeGreaterThanOrEqual(13);
    expect(dashboard.mapCandidates.some((m) => m.id === pubMosque.id)).toBe(true);
    expect(dashboard.mapCandidates.some((m) => m.id === draftMosque.id)).toBe(false);
  });
});
