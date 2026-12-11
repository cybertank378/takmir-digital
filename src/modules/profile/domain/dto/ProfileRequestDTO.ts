import type { PaginationInputDTO } from "@/core/base/PaginationDTO";
import type { ProfileFilter } from "@/modules/profile/domain/types/ProfileFilter";
import type { ProfileInclude } from "@/modules/profile/domain/types/ProfileInclude";

export interface CreateProfileRequestDTO {
    readonly userId: string;
    readonly code: string;
    readonly email: string;
    readonly name: string;
    readonly username?: string | null;
    readonly phone?: string | null;
    readonly avatar?: string | null;
}

/**
 * Sengaja tidak menyertakan `role` agar pengguna tidak dapat mengubah role miliknya sendiri.
 * Field `email` diizinkan untuk diperbarui.
 */
export interface UpdateProfileRequestDTO {
    readonly name?: string;
    readonly email?: string;
    readonly phone?: string | null;
    readonly avatar?: string | null;
}

export interface PaginateProfilesRequestDTO extends Partial<PaginationInputDTO> {
    readonly filter?: ProfileFilter;
    readonly include?: ProfileInclude;
}