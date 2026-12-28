import type { NextRequest } from "next/server";
import { createAutonomousWorkflowNotifier } from "@/app/api/notifications/_factory";
import { createFileStorageService } from "@/core/utils/createFileStorageService";
import { PublicationService } from "@/modules/publication/application/services/PublicationService";
import { CreatePublicationUseCase } from "@/modules/publication/application/usecases/CreatePublicationUseCase";
import { GetPublicationByIdUseCase } from "@/modules/publication/application/usecases/GetPublicationByIdUseCase";
import { GetPublicationEvidenceUseCase } from "@/modules/publication/application/usecases/GetPublicationEvidenceUseCase";
import { PaginatePublicationsUseCase } from "@/modules/publication/application/usecases/PaginatePublicationsUseCase";
import { ReviewPublicationUseCase } from "@/modules/publication/application/usecases/ReviewPublicationUseCase";
import type { PublicationActor } from "@/modules/publication/domain/types/PublicationMetadata";
import {
  type PublicationActorResolver,
  PublicationController,
} from "@/modules/publication/infrastructure/http/PublicationController";
import { PublicationRepository } from "@/modules/publication/infrastructure/repo/PublicationRepository";
import { getAuthenticatedActor } from "@/security/AuthContext";

export async function resolvePublicationActor(
  _request: NextRequest,
): Promise<PublicationActor | null> {
  const sessionActor = await getAuthenticatedActor();
  if (!sessionActor?.userId || !sessionActor.role) {
    return null;
  }

  return {
    userId: sessionActor.userId,
    role: sessionActor.role,
    districtCode: sessionActor.districtCode ?? null,
  };
}

export function createPublicationController(
  resolveActor: PublicationActorResolver = resolvePublicationActor,
): PublicationController {
  const repository = new PublicationRepository();
  const fileStorage = createFileStorageService();
  const workflowNotifier = createAutonomousWorkflowNotifier();

  const createUseCase = new CreatePublicationUseCase(repository, fileStorage, workflowNotifier);
  const paginateUseCase = new PaginatePublicationsUseCase(repository);
  const getByIdUseCase = new GetPublicationByIdUseCase(repository);
  const reviewUseCase = new ReviewPublicationUseCase(repository, workflowNotifier);
  const getEvidenceUseCase = new GetPublicationEvidenceUseCase(repository);

  const service = new PublicationService(
    createUseCase,
    paginateUseCase,
    getByIdUseCase,
    reviewUseCase,
    getEvidenceUseCase,
  );

  return new PublicationController(service, fileStorage, resolveActor);
}
