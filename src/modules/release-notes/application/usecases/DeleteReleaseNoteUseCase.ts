import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { ReleaseNoteRepositoryPort } from "@/modules/release-notes/domain/interfaces/ReleaseNoteRepositoryPort";
import { assertCanManage } from "@/modules/release-notes/domain/policies/ReleaseNoteAuthorizationPolicy";
import type { AuthenticatedActor } from "@/security/Permissions";

export class DeleteReleaseNoteUseCase {
  constructor(private readonly repo: ReleaseNoteRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    id: string,
  ): Promise<Result<{ readonly deleted: true }, DomainError>> {
    const authCheck = assertCanManage(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const current = await this.repo.findById(id);
    if (!current) {
      return err(new NotFoundError("Catatan rilis tidak ditemukan."));
    }

    await this.repo.delete(id);
    return ok({ deleted: true });
  }
}
