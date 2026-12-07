import "dotenv/config";
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/libs/prisma";
import { PrismaUserRepository } from "@/modules/users/infrastructure/repo/PrismaUserRepository";

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabaseUrl)("PrismaUserRepository (Integration)", () => {
  const repo = new PrismaUserRepository(prisma);
  const createdUserIds: string[] = [];

  afterAll(async () => {
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }
    await prisma.$disconnect();
  });

  it("creates, filters, and aggregates user dashboard stats from PostgreSQL", async () => {
    // Arrange
    const uniqueSuffix = Date.now().toString();
    const created = await repo.create({
      name: `Integration Admin ${uniqueSuffix}`,
      email: `integration.${uniqueSuffix}@ltmnu.test`,
      username: `int_admin_${uniqueSuffix}`.slice(0, 28),
      phone: "081299998888",
      passwordHash: "$argon2id$v=19$m=65536,t=3,p=1$placeholder",
      role: "ADMIN_LTMNU",
      status: "AKTIF",
      mosqueId: null,
      emailVerifiedAt: new Date(),
    });
    createdUserIds.push(created.id);

    // Act
    const filtered = await repo.findMany({
      search: uniqueSuffix,
      role: "ADMIN_LTMNU",
    });
    const stats = await repo.getDashboardStats();

    // Assert
    expect(filtered.some((u) => u.id === created.id)).toBe(true);
    expect(stats.totalAccounts).toBeGreaterThanOrEqual(1);
    expect(stats.adminLtmnuCount).toBeGreaterThanOrEqual(1);
  });
});
