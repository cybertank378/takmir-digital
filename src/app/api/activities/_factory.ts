import { GetMosqueActivityAssessmentUseCase } from "@/modules/activities/application/usecases/GetMosqueActivityAssessmentUseCase";
import { SaveActivitySectionUseCase } from "@/modules/activities/application/usecases/SaveActivitySectionUseCase";
import { ActivitiesController } from "@/modules/activities/infrastructure/http/ActivitiesController";
import { PrismaActivityAssessmentRepository } from "@/modules/activities/infrastructure/repo/PrismaActivityAssessmentRepository";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { PrismaAuditLogger } from "@/security/auditLogger";
import { PrismaAuditLogRepository } from "@/security/PrismaAuditLogRepository";

export function createActivitiesController(): ActivitiesController {
  const repo = new PrismaActivityAssessmentRepository();
  const auditLogger = new PrismaAuditLogger(new PrismaAuditLogRepository(), getAuditIpSalt());

  return new ActivitiesController(
    new GetMosqueActivityAssessmentUseCase(repo),
    new SaveActivitySectionUseCase(repo, auditLogger),
  );
}
