import { ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type {
  PublicDistrictWithSubDistrictsDTO,
  RegionQueryPort,
} from "@/modules/portal/domain/interfaces/PublicPortalRepositoryPort";

export class GetPublicRegionsUseCase {
  constructor(private readonly regionQuery: RegionQueryPort) {}

  async execute(): Promise<Result<readonly PublicDistrictWithSubDistrictsDTO[], DomainError>> {
    const districts = await this.regionQuery.listDistrictsWithSubDistricts();
    return ok(districts);
  }
}
