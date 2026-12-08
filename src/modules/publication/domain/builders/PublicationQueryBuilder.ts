import type { PublicationFilter } from "@/modules/publication/domain/types/PublicationFilter";

export interface NormalizedPublicationQuery {
    readonly search?: string;
    readonly status?: PublicationFilter["status"];
    readonly mosqueId?: string;
    readonly submittedById?: string;
    readonly overdueOnly: boolean;
    readonly page: number;
    readonly limit: number;
    readonly skip: number;
}

export function buildPublicationQuery(
    filter: PublicationFilter,
): NormalizedPublicationQuery {
    const page = Math.max(1, Math.floor(filter.page ?? 1));
    const limit = Math.min(50, Math.max(1, Math.floor(filter.limit ?? 10)));
    const search = filter.search?.trim() || undefined;

    return {
        search,
        status: filter.status,
        mosqueId: filter.mosqueId,
        submittedById: filter.submittedById,
        overdueOnly: Boolean(filter.overdueOnly),
        page,
        limit,
        skip: (page - 1) * limit,
    };
}