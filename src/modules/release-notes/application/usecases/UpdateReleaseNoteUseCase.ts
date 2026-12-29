import { err, ok, type Result } from "@/core/base/Result";
import { ConflictError, type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { ReleaseNoteRepositoryPort } from "@/modules/release-notes/domain/interfaces/ReleaseNoteRepositoryPort";
import { assertCanManage } from "@/modules/release-notes/domain/policies/ReleaseNoteAuthorizationPolicy";
import type {
  ReleaseNoteDTO,
  UpdateReleaseNoteInput,
} from "@/modules/release-notes/domain/types/ReleaseNoteTypes";
import type { AuthenticatedActor } from "@/security/Permissions";

export class UpdateReleaseNoteUseCase {
  constructor(private readonly repo: ReleaseNoteRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    id: string,
    input: UpdateReleaseNoteInput,
  ): Promise<Result<ReleaseNoteDTO, DomainError>> {
    const authCheck = assertCanManage(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const current = await this.repo.findById(id);
    if (!current) {
      return err(new NotFoundError("Catatan rilis tidak ditemukan."));
    }

    const nextVersion = input.version?.trim();
    if (nextVersion && nextVersion !== current.version) {
      const duplicate = await this.repo.findByVersion(nextVersion);
      if (duplicate && duplicate.id !== id) {
        return err(new ConflictError(`Catatan rilis untuk versi "${nextVersion}" sudah ada.`));
      }
    }

    const updated = await this.repo.update(id, {
      ...input,
      ...(nextVersion ? { version: nextVersion } : {}),
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.highlights !== undefined
        ? { highlights: input.highlights.map((h) => h.trim()).filter(Boolean) }
        : {}),
    });

    return ok(updated);
  }
}
