import { NextResponse } from "next/server";
import type { CheckHealthUseCase } from "@/modules/health/application/usecases/CheckHealthUseCase";

export class HealthController {
  constructor(private readonly checkHealthUseCase: CheckHealthUseCase) {}

  async getHealth(): Promise<NextResponse> {
    const result = await this.checkHealthUseCase.execute();
    const isHealthy = result.status === "ok";

    return NextResponse.json(
      {
        ok: isHealthy,
        data: result,
      },
      {
        status: isHealthy ? 200 : 503,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  }
}
