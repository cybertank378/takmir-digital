import type { NextRequest } from "next/server";
import { ReportExportService } from "@/modules/reports/application/services/ReportExportService";
import { ReportsService } from "@/modules/reports/application/services/ReportsService";
import { ExportReportUseCase } from "@/modules/reports/application/usecases/ExportReportUseCase";
import type { ReportActor } from "@/modules/reports/domain/types/ReportMetadata";
import { ReportsController } from "@/modules/reports/infrastructure/http/ReportsController";
import { PrismaReportExportRepository } from "@/modules/reports/infrastructure/repo/PrismaReportExportRepository";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { PrismaAuditLogger } from "@/security/auditLogger";
import { PrismaAuditLogRepository } from "@/security/PrismaAuditLogRepository";

async function resolveReportsActor(_request: NextRequest): Promise<ReportActor | null> {
  const actor = await getAuthenticatedActor();
  if (!actor) return null;
  return {
    userId: actor.userId,
    role: actor.role,
    name: actor.name,
    mosqueId: actor.mosqueId,
    districtCode: actor.districtCode ?? null,
  };
}

export function createReportsService(): ReportsService {
  const repository = new PrismaReportExportRepository();
  const formatter = new ReportExportService();
  const auditLogger = new PrismaAuditLogger(new PrismaAuditLogRepository(), getAuditIpSalt());

  return new ReportsService(new ExportReportUseCase(repository, formatter, auditLogger));
}

export function createReportsController(): ReportsController {
  return new ReportsController(createReportsService(), resolveReportsActor);
}
