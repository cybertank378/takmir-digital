import { PrismaPg } from "@prisma/adapter-pg";
import { type Notification, Prisma, PrismaClient } from "@prisma/client";

export { type Notification, Prisma, type PrismaClient };

const PRISMA_CLIENT_SCHEMA_REV = "2026-12-13-branding-publikasi-portal";

const globalForPrisma = globalThis as unknown as {
  prismaClient?: PrismaClient;
  prismaClientRev?: string;
};

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export const prisma =
  globalForPrisma.prismaClient && globalForPrisma.prismaClientRev === PRISMA_CLIENT_SCHEMA_REV
    ? globalForPrisma.prismaClient
    : createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaClient = prisma;
  globalForPrisma.prismaClientRev = PRISMA_CLIENT_SCHEMA_REV;
}
