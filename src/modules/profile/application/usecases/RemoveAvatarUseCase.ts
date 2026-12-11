import { err, ok, type Result } from "@/core/base/Result";
import { DomainError, ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import { ProfileMapper } from "@/modules/profile/domain/mappers/ProfileMapper";
import {
    type ActorContext,
    ProfileAuthorizationPolicy,
} from "@/modules/profile/domain/policies/ProfileAuthorizationPolicy";

export class RemoveAvatarUseCase {
    private readonly policy = new ProfileAuthorizationPolicy();

    constructor(
        private readonly repository: ProfileRepositoryPort,
        private readonly storage: FileStorageInterface,
    ) { }

    public async execute(
        actor: ActorContext,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        try {
            if (!this.policy.canUpdateOwnProfile(actor, actor.userId)) {
                return err(new ForbiddenError("Anda hanya dapat menghapus avatar profil sendiri."));
            }

            const entity = await this.repository.findById(actor.userId);
            if (!entity) {
                return err(new NotFoundError("Profil pengguna tidak ditemukan."));
            }

            const currentAvatar = entity.avatar;
            if (currentAvatar && !currentAvatar.startsWith("http") && !currentAvatar.startsWith("/")) {
                await this.storage.remove(currentAvatar).catch(() => undefined);
            }

            entity.updateDetails({ avatar: null });
            const updated = await this.repository.update(entity);

            return ok(ProfileMapper.toResponseDTO(updated));
        } catch (error) {
            if (error instanceof DomainError) {
                return err(error);
            }
            return err(new DomainError("PROFILE_AVATAR_REMOVE_FAILED", "Gagal menghapus avatar."));
        }
    }
}