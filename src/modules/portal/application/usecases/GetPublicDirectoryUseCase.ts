import { ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { PublicPortalRepositoryPort } from "@/modules/portal/domain/interfaces/PublicPortalRepositoryPort";
import type {
  PublicDirectoryFilter,
  PublicMosqueDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import { toPublicMosqueDTO } from "@/modules/portal/domain/utils/portalSanitizers";

export class GetPublicDirectoryUseCase {
  constructor(private readonly portalRepo: PublicPortalRepositoryPort) {}

  async execute(
    filter: PublicDirectoryFilter = {},
  ): Promise<Result<readonly PublicMosqueDTO[], DomainError>> {
    const candidates = await this.portalRepo.listPublicDirectoryCandidates({
      search: filter.search?.trim() || undefined,
      districtCode: filter.districtCode?.trim() || undefined,
      type: filter.type,
    });

    const filtered: PublicMosqueDTO[] = [];
    for (const item of candidates) {
      if (item.verificationStatus !== undefined && item.verificationStatus !== "TERVERIFIKASI") {
        continue;
      }
      if (item.publicationStatus !== undefined && item.publicationStatus !== "DISETUJUI") {
        continue;
      }
      filtered.push(toPublicMosqueDTO(item));
    }

    return ok(filtered);
  }
}
