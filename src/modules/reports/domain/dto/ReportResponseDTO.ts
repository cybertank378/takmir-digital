import type { ComprehensiveReportPayload } from "@/modules/reports/domain/types/ReportExportTypes";

export type ExportReportResultDTO =
  | {
      readonly kind: "json";
      readonly payload: ComprehensiveReportPayload;
    }
  | {
      readonly kind: "file";
      readonly contentType: string;
      readonly filename: string;
      readonly content: string;
      readonly totalRecords: number;
    };
