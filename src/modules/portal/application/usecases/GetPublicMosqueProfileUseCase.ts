import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import { buildPublicMosqueProfileQuery } from "@/modules/portal/domain/builders/PortalQueryBuilder";
import type { PublicMosqueProfileResponseDTO } from "@/modules/portal/domain/dto/PublicMosqueProfileResponseDTO";
import type { PublicMosqueProfileRepositoryPort } from "@/modules/portal/domain/interfaces/PublicMosqueProfileRepositoryPort";
import { mapPublicMosqueProfileToDTO } from "@/modules/portal/domain/mappers/PublicMosqueProfileMapper";

export interface GetPublicMosqueProfileInput {
    readonly ltmnuCode: string;
    readonly baseUrl: string;
}

export class GetPublicMosqueProfileUseCase {
    constructor(
        private readonly repository: PublicMosqueProfileRepositoryPort,
    ) { }

    async execute(
        input: GetPublicMosqueProfileInput,
    ): Promise<Result<PublicMosqueProfileResponseDTO, DomainError>> {
        const cleanedCode = buildPublicMosqueProfileQuery(input.ltmnuCode);

        if (!cleanedCode) {
            return err(
                new DomainError("Kode profil masjid tidak valid.", "BAD_REQUEST", 400),
            );
        }

        const mosque = await this.repository.findPublishedByCode(cleanedCode);

        if (!mosque) {
            return err(
                new DomainError(
                    "Profil masjid tidak ditemukan atau belum dipublikasikan.",
                    "NOT_FOUND",
                    404,
                ),
            );
        }

        return ok(mapPublicMosqueProfileToDTO(mosque, input.baseUrl));
    }
}