import type { HealthResponseDTO } from "@/modules/health/domain/dto/HealthResponseDTO";
import type { IHealthCheckRepository } from "@/modules/health/domain/interfaces/IHealthCheckRepository";

export class CheckHealthUseCase {
  constructor(private readonly healthRepo: IHealthCheckRepository) {}

  async execute(): Promise<HealthResponseDTO> {
    const startedAt = Date.now();
    let databaseUp = false;

    try {
      await this.healthRepo.pingDatabase();
      databaseUp = true;
    } catch {
      databaseUp = false;
    }

    const latencyMs = Math.max(0, Date.now() - startedAt);

    return {
      status: databaseUp ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      checks: {
        database: {
          status: databaseUp ? "up" : "down",
          latencyMs,
        },
      },
    };
  }
}
