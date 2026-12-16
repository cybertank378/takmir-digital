export interface IHealthCheckRepository {
  pingDatabase(): Promise<void>;
}
