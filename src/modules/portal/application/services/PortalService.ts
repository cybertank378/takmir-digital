import type { ExportPublicDirectoryCsvUseCase } from "@/modules/portal/application/usecases/ExportPublicDirectoryCsvUseCase";
import type { GetPublicDashboardUseCase } from "@/modules/portal/application/usecases/GetPublicDashboardUseCase";
import type { GetPublicDirectoryUseCase } from "@/modules/portal/application/usecases/GetPublicDirectoryUseCase";
import type { PublicDirectoryFilter } from "@/modules/portal/domain/types/PortalTypes";

export class PortalService {
  constructor(
    private readonly getDashboardUseCase: GetPublicDashboardUseCase,
    private readonly getDirectoryUseCase: GetPublicDirectoryUseCase,
    private readonly exportCsvUseCase: ExportPublicDirectoryCsvUseCase,
  ) {}

  getDashboard() {
    return this.getDashboardUseCase.execute();
  }

  getDirectory(filter: PublicDirectoryFilter = {}) {
    return this.getDirectoryUseCase.execute(filter);
  }

  exportDirectoryCsv(filter: PublicDirectoryFilter = {}) {
    return this.exportCsvUseCase.execute(filter);
  }
}
