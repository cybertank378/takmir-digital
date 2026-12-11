import { err, ok, type Result } from "@/core/base/Result";
import { DomainError, ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import { ProfileMapper } from "@/modules/profile/domain/mappers/ProfileMapper";
import {
    type ActorContext,
    ProfileAuthorizationPolicy,
} from "@/modules/profile/domain/policies/ProfileAuthorizationPolicy";
import type { ProfileInclude } from "@/modules/profile/domain/types/ProfileInclude";

export class GetProfileByIdUseCase {
    private readonly policy = new ProfileAuthorizationPolicy();

    constructor(private readonly repository: ProfileRepositoryPort) { }

    public async execute(
        actor: ActorContext,
        targetUserId: string,
        include?: ProfileInclude,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        try {
            if (!this.policy.canReadProfile(actor, targetUserId)) {
                return err(new ForbiddenError("Anda tidak berhak melihat profil ini."));
            }

            const entity = await this.repository.findById(targetUserId, include);
            if (!entity) {
                return err(new NotFoundError("Profil pengguna tidak ditemukan."));
            }

            return ok(ProfileMapper.toResponseDTO(entity));
        } catch (error) {
            if (error instanceof DomainError) {
                return err(error);
            }
            return err(new DomainError("PROFILE_FETCH_FAILED", "Gagal memuat profil pengguna."));
        }
    }
}