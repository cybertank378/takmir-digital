"use client";

import { useCallback, useMemo } from "react";
import { apiRequest } from "@/libs/apiFetch";
import type {
  ComprehensiveReportPayload,
  ReportExportType,
} from "@/modules/reports/domain/types/ReportExportTypes";

export interface ReportExportQueryParams {
  readonly type: ReportExportType;
  readonly districtCode?: string;
  readonly districtName?: string;
  readonly verificationStatus?: string;
  readonly mosqueType?: string;
}

function buildExportUrl(params: ReportExportQueryParams, format: "excel" | "csv" | "json"): string {
  const search = new URLSearchParams({
    type: params.type,
    format,
  });
  if (params.districtCode) search.set("districtCode", params.districtCode);
  if (params.districtName) search.set("districtName", params.districtName);
  if (params.verificationStatus) search.set("verificationStatus", params.verificationStatus);
  if (params.mosqueType) search.set("mosqueType", params.mosqueType);
  return `/api/reports/export?${search.toString()}`;
}

export function useReportsApi() {
  const downloadReport = useCallback(
    async (
      params: ReportExportQueryParams,
      format: "excel" | "csv",
    ): Promise<{ readonly ok: true } | { readonly ok: false; readonly message: string }> => {
      try {
        const response = await fetch(buildExportUrl(params, format), {
          method: "GET",
          credentials: "same-origin",
        });

        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { message?: string } | null;
          return {
            ok: false,
            message: body?.message ?? "Gagal mengunduh laporan. Silakan coba kembali.",
          };
        }

        const blob = await response.blob();
        const disposition = response.headers.get("Content-Disposition") ?? "";
        const filenameMatch = disposition.match(/filename="([^"]+)"/);
        const fallbackExt = format === "excel" ? "xls" : "csv";
        const filename = filenameMatch?.[1] ?? `laporan-ltmnu-${params.type}.${fallbackExt}`;

        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);

        return { ok: true };
      } catch {
        return {
          ok: false,
          message: "Terjadi kesalahan jaringan saat mengunduh laporan.",
        };
      }
    },
    [],
  );

  const getPrintableReport = useCallback(
    (params: Omit<ReportExportQueryParams, "type">) =>
      apiRequest<ComprehensiveReportPayload>(
        buildExportUrl({ ...params, type: "complete" }, "json"),
        { method: "GET" },
      ),
    [],
  );

  return useMemo(
    () => ({
      downloadReport,
      getPrintableReport,
    }),
    [downloadReport, getPrintableReport],
  );
}
