import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

export function createSeedPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL || process.env.DIRECT_URL;
  if (!connectionString || connectionString.trim().length === 0) {
    throw new Error(
      "DIRECT_URL atau DATABASE_URL belum dikonfigurasi pada environment (.env). Tidak dapat terhubung ke PostgreSQL.",
    );
  }

  const adapter = new PrismaPg({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 30_000,
    idleTimeoutMillis: 30_000,
  });

  return new PrismaClient({ adapter });
}
