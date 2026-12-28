import "dotenv/config";
import { formatLtmnuRegistrationCode } from "../src/modules/mosques/domain/utils/ltmnuCodeGenerator";
import { hashPasswordArgon2id } from "./seed/lib/password";
import { createSeedPrismaClient } from "./seed/lib/prisma";

async function seedDevAccounts() {
  if (process.env.NODE_ENV === "production") {
    console.error(
      "[seed:dev] Refused to run in NODE_ENV=production. Dev test accounts are for local development only.",
    );
    process.exitCode = 1;
    return;
  }

  const prisma = createSeedPrismaClient();
  const password = process.env.DEV_TEST_PASSWORD ?? "TakmirDev2026!@#";

  try {
    const subDistrict = await prisma.subDistrict.findFirst({
      select: { code: true, districtCode: true },
      orderBy: { code: "asc" },
    });

    if (!subDistrict) {
      throw new Error("Master regions belum tersedia. Jalankan `npm run db:seed` terlebih dahulu.");
    }

    const devLtmnuCode = formatLtmnuRegistrationCode({
      type: "MASJID",
      tier: "T1",
      districtCode: subDistrict.districtCode,
      subDistrictCode: subDistrict.code,
      sequence: 99999,
    });

    const devMosque = await prisma.mosque.upsert({
      where: { ltmnuCode: devLtmnuCode },
      update: {
        name: "Masjid Al-Ittihad (Dev)",
        type: "MASJID",
        districtCode: subDistrict.districtCode,
        subDistrictCode: subDistrict.code,
        fullAddress: "Jl. Kisamaun No. 1, Kota Tangerang",
        latitude: -6.1783,
        longitude: 106.6319,
      },
      create: {
        ltmnuCode: devLtmnuCode,
        name: "Masjid Al-Ittihad (Dev)",
        type: "MASJID",
        districtCode: subDistrict.districtCode,
        subDistrictCode: subDistrict.code,
        fullAddress: "Jl. Kisamaun No. 1, Kota Tangerang",
        latitude: -6.1783,
        longitude: 106.6319,
      },
      select: { id: true, ltmnuCode: true, name: true },
    });

    const passwordHash = await hashPasswordArgon2id(password);
    const now = new Date();

    const accounts = [
      {
        role: "SUPER_ADMIN" as const,
        username: "superadmin_dev",
        email: "superadmin.dev@takmirdigital.local",
        name: "Super Admin Dev",
        mosqueId: null,
        districtCode: null,
      },
      {
        role: "ADMIN_LTMNU" as const,
        username: "admin_ltmnu_dev",
        email: "admin.ltmnu.dev@takmirdigital.local",
        name: "Admin LTMNU Dev",
        mosqueId: null,
        districtCode: subDistrict.districtCode,
      },
      {
        role: "PENGURUS_MASJID" as const,
        username: "pengurus_dev",
        email: "pengurus.dev@takmirdigital.local",
        name: "Pengurus Masjid Dev",
        mosqueId: devMosque.id,
        districtCode: null,
      },
    ];

    for (const acc of accounts) {
      await prisma.user.upsert({
        where: { email: acc.email },
        update: {
          name: acc.name,
          username: acc.username,
          passwordHash,
          role: acc.role,
          status: "AKTIF",
          mosqueId: acc.mosqueId,
          districtCode: acc.districtCode,
          emailVerifiedAt: now,
        },
        create: {
          name: acc.name,
          email: acc.email,
          username: acc.username,
          passwordHash,
          role: acc.role,
          status: "AKTIF",
          mosqueId: acc.mosqueId,
          districtCode: acc.districtCode,
          emailVerifiedAt: now,
        },
      });
    }

    console.info("[seed:dev] Seeded 3 active dev accounts:", {
      mosque: devMosque.ltmnuCode,
      accounts: accounts.map((a) => ({
        role: a.role,
        username: a.username,
        email: a.email,
      })),
    });
  } finally {
    await prisma.$disconnect();
  }
}

seedDevAccounts().catch((error: unknown) => {
  console.error("[seed:dev] Failed:", error);
  process.exitCode = 1;
});
