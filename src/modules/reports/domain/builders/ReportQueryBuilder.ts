import type { ExportReportRequestDTO } from "@/modules/reports/domain/dto/ReportRequestDTO";
import type { NormalizedReportFilter } from "@/modules/reports/domain/types/ReportFilter";

export const ReportQueryBuilder = {
  buildFilter(input: ExportReportRequestDTO): NormalizedReportFilter {
    return {
      districtCode: input.districtCode?.trim() || undefined,
      districtName: input.districtName?.trim() || undefined,
      verificationStatus: input.verificationStatus?.trim() || undefined,
      type: input.mosqueType?.trim() || undefined,
    };
  },
};
