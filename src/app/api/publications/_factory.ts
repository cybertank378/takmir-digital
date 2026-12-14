import type { NextRequest } from "next/server";
import { createFileStorageService } from "@/core/utils/createFileStorageService";
import { UserRole } from "@/libs/enums";
import { createAutonomousWorkflowNotifier } from "@/app/api/notifications/_factory";
import { PublicationService } from "@/modules/publication/application/services/PublicationService";
import { CreatePublicationUseCase } from "@/modules/publication/application/usecases/CreatePublicationUseCase";
import { GetPublicationByIdUseCase } from "@/modules/publication/application/usecases/GetPublicationByIdUseCase";
import { GetPublicationEvidenceUseCase } from "@/modules/publication/application/usecases/GetPublicationEvidenceUseCase";
import { PaginatePublicationsUseCase } from "@/modules/publication/application/usecases/PaginatePublicationsUseCase";
import { ReviewPublicationUseCase } from "@/modules/publication/application/usecases/ReviewPublicationUseCase";
import type { PublicationActor } from "@/modules/publication/domain/types/PublicationMetadata";
import { PublicationController } from "@/modules/publication/infrastructure/http/PublicationController";
import { PublicationRepository } from "@/modules/publication/infrastructure/repo/PublicationRepository";
import { getAuthenticatedActor } from "@/security/AuthContext";

async function resolvePublicationActor(
    request: NextRequest,
): Promise<PublicationActor | null> {
    const sessionActor = await getAuthenticatedActor();
    if (sessionActor?.userId && sessionActor.role) {
        return {
            userId: sessionActor.userId,
            role: sessionActor.role,
        };
    }

    const userId = request.headers.get("x-user-id")?.trim();
    const role = request.headers.get("x-user-role")?.trim() as UserRole | undefined;
    if (!userId || !role) {
        return null;
    }

    return { userId, role };
}

export function createPublicationController(): PublicationController {
    const repository = new PublicationRepository();
    const fileStorage = createFileStorageService();
    const workflowNotifier = createAutonomousWorkflowNotifier();

    const createUseCase = new CreatePublicationUseCase(
        repository,
        fileStorage,
        workflowNotifier,
    );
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

    return new PublicationController(
        service,
        fileStorage,
        resolvePublicationActor,
    );
}