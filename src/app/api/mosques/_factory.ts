import { createAutonomousWorkflowNotifier } from "@/app/api/notifications/_factory";
import { createFileStorageService } from "@/core/utils/createFileStorageService";
import { DownloadMosqueDocumentUseCase } from "@/modules/mosques/application/usecases/DownloadMosqueDocumentUseCase";
import { GetMosqueProfileUseCase } from "@/modules/mosques/application/usecases/GetMosqueProfileUseCase";
import { GetPengurusDashboardUseCase } from "@/modules/mosques/application/usecases/GetPengurusDashboardUseCase";
import { RequestMosquePublicationUseCase } from "@/modules/mosques/application/usecases/RequestMosquePublicationUseCase";
import { SaveMosqueProfileStepUseCase } from "@/modules/mosques/application/usecases/SaveMosqueProfileStepUseCase";
import { SubmitMosqueForVerificationUseCase } from "@/modules/mosques/application/usecases/SubmitMosqueForVerificationUseCase";
import { UploadMosqueDocumentUseCase } from "@/modules/mosques/application/usecases/UploadMosqueDocumentUseCase";
import { MosquesController } from "@/modules/mosques/infrastructure/http/MosquesController";
import { PrismaMosqueRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueRepository";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { PrismaAuditLogger } from "@/security/auditLogger";
import { PrismaAuditLogRepository } from "@/security/PrismaAuditLogRepository";

export function createMosquesController(): MosquesController {
  const repo = new PrismaMosqueRepository();
  const fileStorage = createFileStorageService();
  const auditLogger = new PrismaAuditLogger(
    new PrismaAuditLogRepository(),
    getAuditIpSalt(),
  );
  const workflowNotifier = createAutonomousWorkflowNotifier();

  return new MosquesController(
    new GetPengurusDashboardUseCase(repo),
    new GetMosqueProfileUseCase(repo),
    new SaveMosqueProfileStepUseCase(repo, auditLogger),
    new UploadMosqueDocumentUseCase(repo, fileStorage, auditLogger),
    new SubmitMosqueForVerificationUseCase(repo, auditLogger, workflowNotifier),
    new DownloadMosqueDocumentUseCase(repo, fileStorage),
    new RequestMosquePublicationUseCase(repo, auditLogger, workflowNotifier),
  );
}