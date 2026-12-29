import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { ReleaseNoteRepositoryPort } from "@/modules/release-notes/domain/interfaces/ReleaseNoteRepositoryPort";
import { assertCanManage } from "@/modules/release-notes/domain/policies/ReleaseNoteAuthorizationPolicy";
import type { ReleaseNoteDTO } from "@/modules/release-notes/domain/types/ReleaseNoteTypes";
import type { AuthenticatedActor } from "@/security/Permissions";

export class ListReleaseNotesUseCase {
  constructor(private readonly repo: ReleaseNoteRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
  ): Promise<Result<readonly ReleaseNoteDTO[], DomainError>> {
    const authCheck = assertCanManage(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const items = await this.repo.findAll();
    return ok(items);
  }
}
