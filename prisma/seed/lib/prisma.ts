import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

export function createSeedPrismaClient(): PrismaClient {
  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
  const adapter = new PrismaPg({
    connectionString,
  });

  return new PrismaClient({ adapter });
}
