import { ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { buildPublicationQuery } from "@/modules/publication/domain/builders/PublicationQueryBuilder";
import type { PaginatedPublicationResponseDTO } from "@/modules/publication/domain/dto/PublicationResponseDTO";
import type { PublicationRepositoryPort } from "@/modules/publication/domain/interfaces/PublicationInterfaces";
import { mapPublicationToDTO } from "@/modules/publication/domain/mappers/PublicationMapper";
import { assertCanViewPublication } from "@/modules/publication/domain/policies/PublicationAuthorizationPolicy";
import type { PublicationFilter } from "@/modules/publication/domain/types/PublicationFilter";
import type { PublicationActor } from "@/modules/publication/domain/types/PublicationMetadata";

export class PaginatePublicationsUseCase {
    constructor(private readonly repository: PublicationRepositoryPort) { }

    async execute(
        actor: PublicationActor,
        filter: PublicationFilter,
    ): Promise<Result<PaginatedPublicationResponseDTO, DomainError>> {
        const authResult = assertCanViewPublication(actor);
        if (!authResult.ok) {
            return authResult;
        }

        const scopedFilter: PublicationFilter =
            actor.role === "ADMIN_LTMNU"
                ? { ...filter, submittedById: actor.userId }
                : filter;

        const query = buildPublicationQuery(scopedFilter);
        const { items, total } = await this.repository.paginate(query);

        const now = new Date();
        const totalPages = Math.max(1, Math.ceil(total / query.limit));

        return ok({
            items: items.map((item) => mapPublicationToDTO(item, now)),
            total,
            page: query.page,
            limit: query.limit,
            totalPages,
        });
    }
}