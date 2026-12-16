import { CheckHealthUseCase } from "@/modules/health/application/usecases/CheckHealthUseCase";
import { HealthController } from "@/modules/health/infrastructure/http/HealthController";
import { PrismaHealthCheckRepository } from "@/modules/health/infrastructure/repo/PrismaHealthCheckRepository";

export function createHealthController(): HealthController {
  const healthRepo = new PrismaHealthCheckRepository();
  const checkHealthUseCase = new CheckHealthUseCase(healthRepo);
  return new HealthController(checkHealthUseCase);
}
