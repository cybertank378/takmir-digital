import { GetPublicDashboardUseCase } from "@/modules/portal/application/usecases/GetPublicDashboardUseCase";
import { GetPublicDirectoryUseCase } from "@/modules/portal/application/usecases/GetPublicDirectoryUseCase";
import { PrismaPublicPortalQueryAdapter } from "@/modules/portal/infrastructure/repo/PrismaPublicPortalQueryAdapter";
import { PortalSection } from "@/sections/portal/pages/PortalSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const adapter = new PrismaPublicPortalQueryAdapter();
  const getDashboard = new GetPublicDashboardUseCase(adapter);
  const getDirectory = new GetPublicDirectoryUseCase(adapter);

  const [dashboardResult, directoryResult] = await Promise.all([
    getDashboard.execute(),
    getDirectory.execute({}),
  ]);

  const dashboard = dashboardResult.ok
    ? dashboardResult.value
    : {
        summary: {
          totalPublishedMosques: 0,
          totalPublishedMushollas: 0,
          totalVerifiedEntities: 0,
          totalDraftEntities: 0,
          totalActiveTakmirs: 0,
          totalInactiveTakmirs: 0,
          averageCompletionPercentage: 0,
        },
        districtRecaps: [],
        statusDistribution: [],
        mapPoints: [],
      };

  const directory = directoryResult.ok ? directoryResult.value : [];

  return <PortalSection dashboard={dashboard} initialDirectory={directory} />;
}
