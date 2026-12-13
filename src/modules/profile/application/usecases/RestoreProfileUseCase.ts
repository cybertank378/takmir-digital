import { err, ok, type Result } from "@/core/base/Result";
import { DomainError, ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import { ProfileMapper } from "@/modules/profile/domain/mappers/ProfileMapper";
import {
    type ActorContext,
    ProfileAuthorizationPolicy,
} from "@/modules/profile/domain/policies/ProfileAuthorizationPolicy";

export class RestoreProfileUseCase {
    private readonly policy = new ProfileAuthorizationPolicy();

    constructor(private readonly repository: ProfileRepositoryPort) { }

    public async execute(
        actor: ActorContext,
        targetUserId: string,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        try {
            if (!this.policy.canUpdateOwnProfile(actor, targetUserId)) {
                return err(new ForbiddenError("Anda hanya dapat memulihkan profil milik sendiri."));
            }

            const existing = await this.repository.findById(targetUserId);
            if (!existing) {
                return err(new NotFoundError("Profil pengguna tidak ditemukan."));
            }

            const restored = await this.repository.restore(targetUserId);
            return ok(ProfileMapper.toResponseDTO(restored));
        } catch (error) {
            if (error instanceof DomainError) {
                return err(error);
            }
            return err(new DomainError("PROFILE_RESTORE_FAILED", "Gagal memulihkan profil."));
        }
    }
}