import type { ReportExportFilter } from "@/modules/reports/domain/types/ReportExportTypes";

export interface NormalizedReportFilter {
  readonly mosqueId?: string;
  readonly districtCode?: string;
  readonly districtName?: string;
  readonly verificationStatus?: string;
  readonly type?: string;
}

export type RawReportFilter = ReportExportFilter;
