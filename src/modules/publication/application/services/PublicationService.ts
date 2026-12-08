import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { CreatePublicationUseCase } from "@/modules/publication/application/usecases/CreatePublicationUseCase";
import type { GetPublicationByIdUseCase } from "@/modules/publication/application/usecases/GetPublicationByIdUseCase";
import type { GetPublicationEvidenceUseCase } from "@/modules/publication/application/usecases/GetPublicationEvidenceUseCase";
import type { PaginatePublicationsUseCase } from "@/modules/publication/application/usecases/PaginatePublicationsUseCase";
import type { ReviewPublicationUseCase } from "@/modules/publication/application/usecases/ReviewPublicationUseCase";
import type {
    ReviewPublicationRequestDTO,
    SubmitPublicationRequestDTO,
} from "@/modules/publication/domain/dto/PublicationRequestDTO";
import type {
    PaginatedPublicationResponseDTO,
    PublicationResponseDTO,
} from "@/modules/publication/domain/dto/PublicationResponseDTO";
import type { PublicationFilter } from "@/modules/publication/domain/types/PublicationFilter";
import type {
    PublicationActor,
    PublicationEvidenceRecord,
} from "@/modules/publication/domain/types/PublicationMetadata";

export class PublicationService {
    constructor(
        private readonly createUseCase: CreatePublicationUseCase,
        private readonly paginateUseCase: PaginatePublicationsUseCase,
        private readonly getByIdUseCase: GetPublicationByIdUseCase,
        private readonly reviewUseCase: ReviewPublicationUseCase,
        private readonly getEvidenceUseCase: GetPublicationEvidenceUseCase,
    ) { }

    submit(
        actor: PublicationActor,
        dto: SubmitPublicationRequestDTO,
    ): Promise<Result<PublicationResponseDTO, DomainError>> {
        return this.createUseCase.execute(actor, dto);
    }

    paginate(
        actor: PublicationActor,
        filter: PublicationFilter,
    ): Promise<Result<PaginatedPublicationResponseDTO, DomainError>> {
        return this.paginateUseCase.execute(actor, filter);
    }

    getById(
        actor: PublicationActor,
        id: string,
    ): Promise<Result<PublicationResponseDTO, DomainError>> {
        return this.getByIdUseCase.execute(actor, id);
    }

    review(
        actor: PublicationActor,
        dto: ReviewPublicationRequestDTO,
    ): Promise<Result<PublicationResponseDTO, DomainError>> {
        return this.reviewUseCase.execute(actor, dto);
    }

    getEvidence(
        actor: PublicationActor,
        evidenceId: string,
    ): Promise<Result<PublicationEvidenceRecord, DomainError>> {
        return this.getEvidenceUseCase.execute(actor, evidenceId);
    }
}