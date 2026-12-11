import { err, ok, type Result } from "@/core/base/Result";
import { DomainError, ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import type { UpdateProfileRequestDTO } from "@/modules/profile/domain/dto/ProfileRequestDTO";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import { ProfileMapper } from "@/modules/profile/domain/mappers/ProfileMapper";
import {
    type ActorContext,
    ProfileAuthorizationPolicy,
} from "@/modules/profile/domain/policies/ProfileAuthorizationPolicy";

export class UpdateProfileUseCase {
    private readonly policy = new ProfileAuthorizationPolicy();

    constructor(private readonly repository: ProfileRepositoryPort) { }

    public async execute(
        actor: ActorContext,
        targetUserId: string,
        payload: UpdateProfileRequestDTO,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        try {
            if (!this.policy.canUpdateOwnProfile(actor, targetUserId)) {
                return err(new ForbiddenError("Anda hanya dapat mengubah profil milik sendiri."));
            }

            const entity = await this.repository.findById(targetUserId);
            if (!entity) {
                return err(new NotFoundError("Profil pengguna tidak ditemukan."));
            }

            // Role dan username pada entity bersifat read-only dan tidak dimutasi di sini.
            entity.updateDetails({
                name: payload.name,
                email: payload.email,
                phone: payload.phone,
                avatar: payload.avatar,
            });

            const updated = await this.repository.update(entity);
            return ok(ProfileMapper.toResponseDTO(updated));
        } catch (error) {
            if (error instanceof DomainError) {
                return err(error);
            }
            return err(new DomainError("PROFILE_UPDATE_FAILED", "Gagal memperbarui profil."));
        }
    }
}