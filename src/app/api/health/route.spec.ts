import { describe, expect, it, vi } from "vitest";
import { CheckHealthUseCase } from "@/modules/health/application/usecases/CheckHealthUseCase";
import type { IHealthCheckRepository } from "@/modules/health/domain/interfaces/IHealthCheckRepository";
import { HealthController } from "@/modules/health/infrastructure/http/HealthController";

describe("GET /api/health (HealthController + CheckHealthUseCase)", () => {
  it("mengembalikan HTTP 200 saat database sehat", async () => {
    const repo: IHealthCheckRepository = {
      pingDatabase: vi.fn().mockResolvedValue(undefined),
    };
    const controller = new HealthController(new CheckHealthUseCase(repo));

    const response = await controller.getHealth();
    const body = (await response.json()) as {
      ok: boolean;
      data: {
        status: string;
        timestamp: string;
        uptimeSeconds: number;
        checks: { database: { status: string; latencyMs: number } };
      };
    };

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(body.ok).toBe(true);
    expect(body.data.status).toBe("ok");
    expect(body.data.checks.database.status).toBe("up");
    expect(body.data.checks.database.latencyMs).toBeGreaterThanOrEqual(0);
  });

  it("mengembalikan HTTP 503 degraded saat database gagal diakses", async () => {
    const repo: IHealthCheckRepository = {
      pingDatabase: vi.fn().mockRejectedValue(new Error("connection refused")),
    };
    const controller = new HealthController(new CheckHealthUseCase(repo));

    const response = await controller.getHealth();
    const body = (await response.json()) as {
      ok: boolean;
      data: {
        status: string;
        checks: { database: { status: string; latencyMs: number } };
      };
    };

    expect(response.status).toBe(503);
    expect(body.ok).toBe(false);
    expect(body.data.status).toBe("degraded");
    expect(body.data.checks.database.status).toBe("down");
  });
});
