import { createAutonomousWorkflowNotifier } from "@/app/api/notifications/_factory";
import { DecideRegistrationAccountUseCase } from "@/modules/mosques/application/usecases/DecideRegistrationAccountUseCase";
import { GetMosqueVersionDiffUseCase } from "@/modules/mosques/application/usecases/GetMosqueVersionDiffUseCase";
import { ListMosquesAdminUseCase } from "@/modules/mosques/application/usecases/ListMosquesAdminUseCase";
import { StartMosqueReviewUseCase } from "@/modules/mosques/application/usecases/StartMosqueReviewUseCase";
import { SubmitAdminRecommendationUseCase } from "@/modules/mosques/application/usecases/SubmitAdminRecommendationUseCase";
import { SuperAdminDecidePublicationUseCase } from "@/modules/mosques/application/usecases/SuperAdminDecidePublicationUseCase";
import { SuperAdminDecideVerificationUseCase } from "@/modules/mosques/application/usecases/SuperAdminDecideVerificationUseCase";
import { MosqueVerificationController } from "@/modules/mosques/infrastructure/http/MosqueVerificationController";
import { PrismaMosqueVerificationRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueVerificationRepository";
import { getAuditIpSalt } from "@/security/auditIpSalt";

export function createMosqueVerificationController(): MosqueVerificationController {
  const repo = new PrismaMosqueVerificationRepository();
  const ipSalt = getAuditIpSalt();
  const workflowNotifier = createAutonomousWorkflowNotifier();

  return new MosqueVerificationController(
    repo,
    new ListMosquesAdminUseCase(repo),
    new StartMosqueReviewUseCase(repo, ipSalt, workflowNotifier),
    new SubmitAdminRecommendationUseCase(repo, ipSalt, workflowNotifier),
    new SuperAdminDecideVerificationUseCase(repo, ipSalt, workflowNotifier),
    new SuperAdminDecidePublicationUseCase(repo, ipSalt, workflowNotifier),
    new GetMosqueVersionDiffUseCase(repo),
    new DecideRegistrationAccountUseCase(repo, ipSalt, workflowNotifier),
  );
}
