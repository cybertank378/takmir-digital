export type HealthStatus = "ok" | "degraded";
export type DependencyStatus = "up" | "down";

export interface HealthDependencyCheckDTO {
  readonly status: DependencyStatus;
  readonly latencyMs: number;
}

export interface HealthResponseDTO {
  readonly status: HealthStatus;
  readonly timestamp: string;
  readonly uptimeSeconds: number;
  readonly checks: {
    readonly database: HealthDependencyCheckDTO;
  };
}
