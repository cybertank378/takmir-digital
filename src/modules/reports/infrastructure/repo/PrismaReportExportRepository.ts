import { prisma } from "@/libs/prisma";
import {
  type ReportMosqueRecord,
  ReportQueryBuilder,
} from "@/modules/reports/domain/builders/ReportQueryBuilder";
import type { ReportRepositoryPort } from "@/modules/reports/domain/interfaces/ReportsInterfaces";
import { mapReportMosqueRecords } from "@/modules/reports/domain/mappers/ReportMapper";
import type { NormalizedReportFilter } from "@/modules/reports/domain/types/ReportFilter";

export type { ReportMosqueRecord };

export class PrismaReportExportRepository implements ReportRepositoryPort {
  async findDetailedMosques(filter: NormalizedReportFilter = {}): Promise<ReportMosqueRecord[]> {
    const rows = await prisma.mosque.findMany(ReportQueryBuilder.buildDetailedMosquesArgs(filter));
    return mapReportMosqueRecords(rows);
  }
}
