import type { ReportMosqueRecord } from "@/modules/reports/domain/builders/ReportQueryBuilder";

export function mapReportMosqueRecords(rows: readonly ReportMosqueRecord[]): ReportMosqueRecord[] {
  return [...rows];
}
