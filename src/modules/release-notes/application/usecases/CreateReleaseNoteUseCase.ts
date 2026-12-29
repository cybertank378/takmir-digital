import { err, ok, type Result } from "@/core/base/Result";
import { ConflictError, type DomainError } from "@/core/errors/DomainError";
import type { ReleaseNoteRepositoryPort } from "@/modules/release-notes/domain/interfaces/ReleaseNoteRepositoryPort";
import { assertCanManage } from "@/modules/release-notes/domain/policies/ReleaseNoteAuthorizationPolicy";
import type {
  CreateReleaseNoteInput,
  ReleaseNoteDTO,
} from "@/modules/release-notes/domain/types/ReleaseNoteTypes";
import type { AuthenticatedActor } from "@/security/Permissions";

export class CreateReleaseNoteUseCase {
  constructor(private readonly repo: ReleaseNoteRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: CreateReleaseNoteInput,
  ): Promise<Result<ReleaseNoteDTO, DomainError>> {
    const authCheck = assertCanManage(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const normalizedVersion = input.version.trim();
    const existing = await this.repo.findByVersion(normalizedVersion);
    if (existing) {
      return err(new ConflictError(`Catatan rilis untuk versi "${normalizedVersion}" sudah ada.`));
    }

    const created = await this.repo.create(
      {
        ...input,
        version: normalizedVersion,
        title: input.title.trim(),
        highlights: input.highlights.map((h) => h.trim()).filter(Boolean),
      },
      authCheck.value.userId,
    );

    return ok(created);
  }
}
