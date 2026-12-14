import type { NormalizedReportFilter } from "@/modules/reports/domain/types/ReportFilter";
import type { ReportMosqueRecord } from "@/modules/reports/infrastructure/repo/PrismaReportExportRepository";

export interface ReportRepositoryPort {
  findDetailedMosques(filter?: NormalizedReportFilter): Promise<ReportMosqueRecord[]>;
}
