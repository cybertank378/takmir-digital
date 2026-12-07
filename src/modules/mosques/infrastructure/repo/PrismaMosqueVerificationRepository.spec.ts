import "dotenv/config";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/libs/prisma";
import { PrismaMosqueVerificationRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueVerificationRepository";

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabaseUrl)(
  "PrismaMosqueVerificationRepository (Atomic Transaction Integration)",
  () => {
    const repo = new PrismaMosqueVerificationRepository(prisma);
    let testMosqueId: string | null = null;
    let testAdminId: string | null = null;

    beforeAll(async () => {
      const sub = await prisma.subDistrict.findFirst({
        select: { code: true, districtCode: true },
      });
      if (!sub) return;

      const suffix = Date.now().toString();
      const admin = await prisma.user.create({
        data: {
          name: "Verification Int Admin",
          email: `ver.admin.${suffix}@ltmnu.test`,
          username: `ver_admin_${suffix}`.slice(0, 28),
          passwordHash: "$argon2id$v=19$m=65536,t=3,p=1$placeholder",
          role: "ADMIN_LTMNU",
          status: "AKTIF",
        },
        select: { id: true },
      });
      testAdminId = admin.id;

      const mosque = await prisma.mosque.create({
        data: {
          ltmnuCode: `LTMNU-VER-${suffix}`,
          name: "Masjid Integration Verifikasi",
          type: "MASJID",
          districtCode: sub.districtCode,
          subDistrictCode: sub.code,
          fullAddress: "Jl. Verifikasi",
          verificationStatus: "DIAJUKAN",
        },
        select: { id: true },
      });
      testMosqueId = mosque.id;
    });

    afterAll(async () => {
      if (testMosqueId) {
        await prisma.auditLog.deleteMany({ where: { mosqueId: testMosqueId } });
        await prisma.mosque.delete({ where: { id: testMosqueId } });
      }
      if (testAdminId) {
        await prisma.user.delete({ where: { id: testAdminId } });
      }
      await prisma.$disconnect();
    });

    it("updates mosque status, inserts verification_log, and inserts audit_log atomically", async () => {
      if (!testMosqueId || !testAdminId) return;

      // Act
      await repo.transitionVerificationAtomic({
        mosqueId: testMosqueId,
        fromStatus: "DIAJUKAN",
        toStatus: "DALAM_PEMERIKSAAN",
        adminId: testAdminId,
        superAdminId: null,
        notes: "Mulai pemeriksaan integrasi",
        auditAction: "MOSQUE_REVIEW_STARTED",
        audit: {
          userId: testAdminId,
          ipHash: "a".repeat(64),
          userAgent: "Vitest",
        },
      });

      // Assert
      const [mosque, verLogs, auditLogs] = await Promise.all([
        repo.findMosqueStatuses(testMosqueId),
        prisma.verificationLog.findMany({ where: { mosqueId: testMosqueId } }),
        prisma.auditLog.findMany({ where: { mosqueId: testMosqueId } }),
      ]);

      expect(mosque?.verificationStatus).toBe("DALAM_PEMERIKSAAN");
      expect(verLogs).toHaveLength(1);
      expect(verLogs[0]?.toStatus).toBe("DALAM_PEMERIKSAAN");
      expect(auditLogs).toHaveLength(1);
      expect(auditLogs[0]?.action).toBe("MOSQUE_REVIEW_STARTED");
    });
  },
);
