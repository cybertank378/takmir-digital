import { err, ok, type Result } from "@/core/base/Result";
import { DomainError, ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import {
    type ActorContext,
    ProfileAuthorizationPolicy,
} from "@/modules/profile/domain/policies/ProfileAuthorizationPolicy";

export class DeleteProfileUseCase {
    private readonly policy = new ProfileAuthorizationPolicy();

    constructor(private readonly repository: ProfileRepositoryPort) { }

    public async execute(
        actor: ActorContext,
        targetUserId: string,
    ): Promise<Result<void, DomainError>> {
        try {
            if (!this.policy.canUpdateOwnProfile(actor, targetUserId)) {
                return err(new ForbiddenError("Anda hanya dapat menghapus profil milik sendiri."));
            }

            const existing = await this.repository.findById(targetUserId);
            if (!existing) {
                return err(new NotFoundError("Profil pengguna tidak ditemukan."));
            }

            await this.repository.softDelete(targetUserId);
            return ok(undefined);
        } catch (error) {
            if (error instanceof DomainError) {
                return err(error);
            }
            return err(new DomainError("PROFILE_DELETE_FAILED", "Gagal menghapus profil."));
        }
    }
}