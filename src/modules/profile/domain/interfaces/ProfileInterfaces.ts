import type { PaginatedResultDTO } from "@/core/base/PaginationDTO";
import type { ProfileEntity } from "@/modules/profile/domain/entities/ProfileEntity";
import type { ProfileFilter } from "@/modules/profile/domain/types/ProfileFilter";
import type { ProfileInclude } from "@/modules/profile/domain/types/ProfileInclude";

export interface ProfileRepositoryPort {
    findById(id: string, include?: ProfileInclude): Promise<ProfileEntity | null>;
    paginate(params: {
        readonly page: number;
        readonly limit: number;
        readonly filter?: ProfileFilter;
        readonly include?: ProfileInclude;
    }): Promise<PaginatedResultDTO<ProfileEntity>>;
    create(entity: ProfileEntity): Promise<ProfileEntity>;
    update(entity: ProfileEntity): Promise<ProfileEntity>;
    softDelete(id: string): Promise<void>;
    restore(id: string): Promise<ProfileEntity>;
}