import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { ReleaseNoteRepositoryPort } from "@/modules/release-notes/domain/interfaces/ReleaseNoteRepositoryPort";
import { assertCanReadLatest } from "@/modules/release-notes/domain/policies/ReleaseNoteAuthorizationPolicy";
import type { ReleaseNoteDTO } from "@/modules/release-notes/domain/types/ReleaseNoteTypes";
import type { AuthenticatedActor } from "@/security/Permissions";

export class GetLatestReleaseNoteUseCase {
  constructor(private readonly repo: ReleaseNoteRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
  ): Promise<Result<ReleaseNoteDTO | null, DomainError>> {
    const authCheck = assertCanReadLatest(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const latest = await this.repo.findLatestActive();
    return ok(latest);
  }
}
