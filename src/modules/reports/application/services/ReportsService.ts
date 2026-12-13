import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { ExportReportUseCase } from "@/modules/reports/application/usecases/ExportReportUseCase";
import type { ExportReportRequestDTO } from "@/modules/reports/domain/dto/ReportRequestDTO";
import type { ExportReportResultDTO } from "@/modules/reports/domain/dto/ReportResponseDTO";
import type { ReportActor, ReportRequestMeta } from "@/modules/reports/domain/types/ReportMetadata";

export class ReportsService {
  constructor(private readonly exportReportUseCase: ExportReportUseCase) {}

  exportReport(
    actor: ReportActor,
    input: ExportReportRequestDTO,
    meta?: ReportRequestMeta,
  ): Promise<Result<ExportReportResultDTO, DomainError>> {
    return this.exportReportUseCase.execute(actor, input, meta);
  }
}
