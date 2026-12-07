import { ListBrandingRequestsUseCase } from "@/modules/branding-requests/application/usecases/ListBrandingRequestsUseCase";
import { ProcessBrandingRequestUseCase } from "@/modules/branding-requests/application/usecases/ProcessBrandingRequestUseCase";
import { SubmitBrandingRequestUseCase } from "@/modules/branding-requests/application/usecases/SubmitBrandingRequestUseCase";
import { BrandingRequestsController } from "@/modules/branding-requests/infrastructure/http/BrandingRequestsController";
import { PrismaBrandingRequestRepository } from "@/modules/branding-requests/infrastructure/repo/PrismaBrandingRequestRepository";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { PrismaAuditLogger } from "@/security/auditLogger";
import { PrismaAuditLogRepository } from "@/security/PrismaAuditLogRepository";

export function createBrandingRequestsController(): BrandingRequestsController {
  const repo = new PrismaBrandingRequestRepository();
  const auditLogger = new PrismaAuditLogger(new PrismaAuditLogRepository(), getAuditIpSalt());

  return new BrandingRequestsController(
    new ListBrandingRequestsUseCase(repo),
    new SubmitBrandingRequestUseCase(repo, auditLogger),
    new ProcessBrandingRequestUseCase(repo, auditLogger),
  );
}
