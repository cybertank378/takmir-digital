import type { PaginatedResultDTO } from "@/core/base/PaginationDTO";
import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { PaginateProfilesRequestDTO } from "@/modules/profile/domain/dto/ProfileRequestDTO";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import { ProfileMapper } from "@/modules/profile/domain/mappers/ProfileMapper";

export class PaginateProfilesUseCase {
    constructor(private readonly repository: ProfileRepositoryPort) { }

    public async execute(
        request: PaginateProfilesRequestDTO,
    ): Promise<Result<PaginatedResultDTO<ProfileResponseDTO>, DomainError>> {
        try {
            const page = request.page ?? 1;
            const limit = request.limit ?? 10;
            const paged = await this.repository.paginate({
                page,
                limit,
                filter: request.filter,
                include: request.include,
            });

            return ok({
                ...paged,
                items: paged.items.map(ProfileMapper.toResponseDTO),
            });
        } catch {
            return err(new DomainError("PROFILE_PAGINATE_FAILED", "Gagal memuat daftar profil."));
        }
    }
}