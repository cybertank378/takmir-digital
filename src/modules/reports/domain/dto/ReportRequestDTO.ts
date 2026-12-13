import type {
  ReportExportFormat,
  ReportExportType,
} from "@/modules/reports/domain/types/ReportExportTypes";

export interface ExportReportRequestDTO {
  readonly type: ReportExportType;
  readonly format: ReportExportFormat;
  readonly districtCode?: string;
  readonly districtName?: string;
  readonly verificationStatus?: string;
  readonly mosqueType?: string;
}
