import type { ExportPublicDirectoryCsvUseCase } from "@/modules/portal/application/usecases/ExportPublicDirectoryCsvUseCase";
import type { GetPublicDashboardUseCase } from "@/modules/portal/application/usecases/GetPublicDashboardUseCase";
import type { GetPublicDirectoryUseCase } from "@/modules/portal/application/usecases/GetPublicDirectoryUseCase";
import type {
  GetPublicDocumentInput,
  GetPublicDocumentUseCase,
} from "@/modules/portal/application/usecases/GetPublicDocumentUseCase";
import type {
  GetPublicMosqueProfileInput,
  GetPublicMosqueProfileUseCase,
} from "@/modules/portal/application/usecases/GetPublicMosqueProfileUseCase";
import type { PublicDirectoryFilter } from "@/modules/portal/domain/types/PortalTypes";

export class PortalService {
  constructor(
    private readonly getDashboardUseCase: GetPublicDashboardUseCase,
    private readonly getDirectoryUseCase: GetPublicDirectoryUseCase,
    private readonly exportCsvUseCase: ExportPublicDirectoryCsvUseCase,
    private readonly getPublicMosqueProfileUseCase: GetPublicMosqueProfileUseCase,
    private readonly getPublicDocumentUseCase: GetPublicDocumentUseCase,
  ) { }

  getDashboard() {
    return this.getDashboardUseCase.execute();
  }

  getDirectory(filter: PublicDirectoryFilter = {}) {
    return this.getDirectoryUseCase.execute(filter);
  }

  exportDirectoryCsv(filter: PublicDirectoryFilter = {}) {
    return this.exportCsvUseCase.execute(filter);
  }

  getMosqueProfile(input: GetPublicMosqueProfileInput) {
    return this.getPublicMosqueProfileUseCase.execute(input);
  }

  getPublicDocument(input: GetPublicDocumentInput) {
    return this.getPublicDocumentUseCase.execute(input);
  }
}