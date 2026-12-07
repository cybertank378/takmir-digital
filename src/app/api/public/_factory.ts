import { ExportPublicDirectoryCsvUseCase } from "@/modules/portal/application/usecases/ExportPublicDirectoryCsvUseCase";
import { GetPublicDashboardUseCase } from "@/modules/portal/application/usecases/GetPublicDashboardUseCase";
import { GetPublicDirectoryUseCase } from "@/modules/portal/application/usecases/GetPublicDirectoryUseCase";
import { GetPublicRegionsUseCase } from "@/modules/portal/application/usecases/GetPublicRegionsUseCase";
import { PublicPortalController } from "@/modules/portal/infrastructure/http/PublicPortalController";
import { PrismaPublicPortalQueryAdapter } from "@/modules/portal/infrastructure/repo/PrismaPublicPortalQueryAdapter";

export function createPublicPortalController(): PublicPortalController {
  const adapter = new PrismaPublicPortalQueryAdapter();
  const getDashboard = new GetPublicDashboardUseCase(adapter);
  const getDirectory = new GetPublicDirectoryUseCase(adapter);
  const exportCsv = new ExportPublicDirectoryCsvUseCase(getDirectory);
  const getRegions = new GetPublicRegionsUseCase(adapter);
  return new PublicPortalController(getDashboard, getDirectory, exportCsv, getRegions);
}
