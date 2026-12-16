import { prisma } from "@/libs/prisma";
import type { IHealthCheckRepository } from "@/modules/health/domain/interfaces/IHealthCheckRepository";

export class PrismaHealthCheckRepository implements IHealthCheckRepository {
  async pingDatabase(): Promise<void> {
    await prisma.$queryRaw`SELECT 1`;
  }
}
