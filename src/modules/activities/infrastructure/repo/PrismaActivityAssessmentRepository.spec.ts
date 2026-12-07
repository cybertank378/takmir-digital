import "dotenv/config";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/libs/prisma";
import { PrismaActivityAssessmentRepository } from "@/modules/activities/infrastructure/repo/PrismaActivityAssessmentRepository";

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabaseUrl)("PrismaActivityAssessmentRepository (Integration)", () => {
  const repo = new PrismaActivityAssessmentRepository(prisma);
  let testMosqueId: string | null = null;

  beforeAll(async () => {
    const sub = await prisma.subDistrict.findFirst({
      select: { code: true, districtCode: true },
    });
    if (!sub) return;

    const mosque = await prisma.mosque.create({
      data: {
        ltmnuCode: `LTMNU-TEST-${Date.now()}`,
        name: "Masjid Integration Test Kegiatan",
        type: "MASJID",
        districtCode: sub.districtCode,
        subDistrictCode: sub.code,
        fullAddress: "Jl. Test Integrasi",
      },
      select: { id: true },
    });
    testMosqueId = mosque.id;
  });

  afterAll(async () => {
    if (testMosqueId) {
      await prisma.mosque.delete({ where: { id: testMosqueId } });
    }
    await prisma.$disconnect();
  });

  it("upserts answers without creating duplicate rows when toggled from Ya to Tidak", async () => {
    if (!testMosqueId) return;

    // Arrange & Act
    await repo.upsertMany(testMosqueId, [
      { sectionCode: "A", questionCode: "A1", answer: true, notes: "Awal" },
    ]);
    await repo.upsertMany(testMosqueId, [
      { sectionCode: "A", questionCode: "A1", answer: false, notes: "Revisi" },
    ]);

    const rows = await repo.listByMosque(testMosqueId);

    // Assert
    expect(rows).toHaveLength(1);
    expect(rows[0]?.questionCode).toBe("A1");
    expect(rows[0]?.answer).toBe(false);
    expect(rows[0]?.notes).toBe("Revisi");
  });
});
