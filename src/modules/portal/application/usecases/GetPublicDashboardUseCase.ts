import { ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { PublicPortalRepositoryPort } from "@/modules/portal/domain/interfaces/PublicPortalRepositoryPort";
import type {
  PublicDashboardDTO,
  PublicMapPointDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import { toPublicMapPointDTO } from "@/modules/portal/domain/utils/portalSanitizers";

export class GetPublicDashboardUseCase {
  constructor(private readonly portalRepo: PublicPortalRepositoryPort) {}

  async execute(): Promise<Result<PublicDashboardDTO, DomainError>> {
    const agg = await this.portalRepo.getPublicDashboardAggregate();

    const mapPoints: PublicMapPointDTO[] = [];
    for (const candidate of agg.mapCandidates) {
      if (
        candidate.verificationStatus !== undefined &&
        candidate.verificationStatus !== "TERVERIFIKASI"
      ) {
        continue;
      }
      if (
        candidate.publicationStatus !== undefined &&
        candidate.publicationStatus !== "DISETUJUI"
      ) {
        continue;
      }
      const point = toPublicMapPointDTO(candidate);
      if (point) {
        mapPoints.push(point);
      }
    }

    return ok({
      summary: {
        totalPublishedMosques: agg.totalPublishedMosques,
        totalPublishedMushollas: agg.totalPublishedMushollas,
        totalVerifiedEntities: agg.totalVerifiedEntities,
        totalDraftEntities: agg.totalDraftEntities,
        totalActiveTakmirs: agg.totalActiveTakmirs,
        totalInactiveTakmirs: agg.totalInactiveTakmirs,
        averageCompletionPercentage: agg.averageCompletionPercentage,
      },
      districtRecaps: agg.districtRecaps,
      statusDistribution: agg.statusDistribution,
      mapPoints,
    });
  }
}
