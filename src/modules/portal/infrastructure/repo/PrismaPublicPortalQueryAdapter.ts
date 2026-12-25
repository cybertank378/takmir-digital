import { prisma } from "@/libs/prisma";
import {
  buildActiveReferenceItemsArgs,
  buildDistrictsWithSubDistrictsArgs,
  buildPortalDirectoryCandidatesArgs,
  buildPortalDistrictsArgs,
  buildPortalMosqueStatsArgs,
  buildPortalPublishedMosquesArgs,
  buildPortalTakmirPositionCountArgs,
} from "@/modules/portal/domain/builders/PortalQueryBuilder";
import type {
  PublicDashboardAggregateRow,
  PublicDistrictWithSubDistrictsDTO,
  PublicPortalRepositoryPort,
  RegionQueryPort,
} from "@/modules/portal/domain/interfaces/PublicPortalRepositoryPort";
import {
  mapPortalAggregateRows,
  mapPortalMosqueRowToCandidate,
} from "@/modules/portal/domain/mappers/PortalMapper";
import type { PublicDirectoryFilter } from "@/modules/portal/domain/types/PortalTypes";
import type { RawPublicMosqueCandidate } from "@/modules/portal/domain/utils/portalSanitizers";

export class PrismaPublicPortalQueryAdapter implements PublicPortalRepositoryPort, RegionQueryPort {
  async getPublicDashboardAggregate(): Promise<PublicDashboardAggregateRow> {
    const [districts, mosqueStatsRows, activeTakmirs, inactiveTakmirs, publishedMosques] =
      await Promise.all([
        prisma.district.findMany(buildPortalDistrictsArgs()),
        prisma.mosque.findMany(buildPortalMosqueStatsArgs()),
        prisma.takmirPosition.count(buildPortalTakmirPositionCountArgs(true)),
        prisma.takmirPosition.count(buildPortalTakmirPositionCountArgs(false)),
        prisma.mosque.findMany(buildPortalPublishedMosquesArgs()),
      ]);

    return mapPortalAggregateRows({
      districts,
      mosqueStatsRows,
      activeTakmirs,
      inactiveTakmirs,
      publishedMosques,
    });
  }

  async listPublicDirectoryCandidates(
    filter: PublicDirectoryFilter,
  ): Promise<readonly RawPublicMosqueCandidate[]> {
    const rows = await prisma.mosque.findMany(buildPortalDirectoryCandidatesArgs(filter));
    return rows.map(mapPortalMosqueRowToCandidate);
  }

  async listDistrictsWithSubDistricts(): Promise<readonly PublicDistrictWithSubDistrictsDTO[]> {
    return prisma.district.findMany(buildDistrictsWithSubDistrictsArgs());
  }

  async listActiveReferenceItems(
    types?: readonly string[],
  ): Promise<readonly { readonly type: string; readonly label: string }[]> {
    return prisma.referenceItem.findMany(buildActiveReferenceItemsArgs(types));
  }
}
