import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { ReportExportService } from "@/modules/reports/application/services/ReportExportService";
import { ReportQueryBuilder } from "@/modules/reports/domain/builders/ReportQueryBuilder";
import type { ExportReportRequestDTO } from "@/modules/reports/domain/dto/ReportRequestDTO";
import type { ExportReportResultDTO } from "@/modules/reports/domain/dto/ReportResponseDTO";
import type { ReportRepositoryPort } from "@/modules/reports/domain/interfaces/ReportsInterfaces";
import { ReportAuthorizationPolicy } from "@/modules/reports/domain/policies/ReportAuthorizationPolicy";
import type { ReportActor, ReportRequestMeta } from "@/modules/reports/domain/types/ReportMetadata";
import type { AuditLoggerPort } from "@/security/auditLogger";

export class ExportReportUseCase {
  constructor(
    private readonly repository: ReportRepositoryPort,
    private readonly formatter: ReportExportService,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: ReportActor,
    input: ExportReportRequestDTO,
    meta: ReportRequestMeta = {},
  ): Promise<Result<ExportReportResultDTO, DomainError>> {
    const authError = ReportAuthorizationPolicy.assertCanExport(actor);
    if (authError) {
      return err(authError);
    }

    const scope = ReportAuthorizationPolicy.resolveScope(actor);
    const rawFilter = ReportQueryBuilder.buildFilter(input);
    const filter = ReportAuthorizationPolicy.applyScopeFilter(actor, rawFilter);
    const records = await this.repository.findDetailedMosques(filter);

    const payload = this.formatter.buildComprehensivePayload(records, {
      generatedByName: actor.name,
      generatedByRole: actor.role,
      reportScope: scope,
      filter,
    });

    await this.auditLogger
      .log({
        action: "REPORT_EXPORTED",
        entityType: "Report",
        userId: actor.userId,
        mosqueId: actor.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: {
          scope,
          format: input.format,
          filter,
          documentNumber: payload.documentNumber,
          totalRecords: records.length,
        },
      })
      .catch(() => {
        // Jangan gagalkan unduhan laporan jika pencatatan audit log bermasalah
      });

    if (input.format === "json") {
      return ok({
        kind: "json",
        payload,
      });
    }

    const filename = this.formatter.buildUnifiedFilename(payload, input.format);

    if (input.format === "excel") {
      return ok({
        kind: "file",
        contentType: "application/vnd.ms-excel; charset=utf-8",
        filename,
        content: this.formatter.generateExcelXml(payload, "complete"),
        totalRecords: records.length,
      });
    }

    return ok({
      kind: "file",
      contentType: "text/csv; charset=utf-8",
      filename,
      content: this.formatter.generateUnifiedCsv(payload),
      totalRecords: records.length,
    });
  }
}
