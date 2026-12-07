import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { ActivityAssessmentRepositoryPort } from "@/modules/activities/domain/interfaces/ActivityAssessmentRepositoryPort";
import { calculateActivityProgress } from "@/modules/activities/domain/services/activityProgressCalculator";
import type { MosqueActivityAssessmentDTO } from "@/modules/activities/domain/types/ActivityTypes";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class GetMosqueActivityAssessmentUseCase {
  constructor(private readonly repo: ActivityAssessmentRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    targetMosqueId?: string | null,
  ): Promise<Result<MosqueActivityAssessmentDTO, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const mosqueId = targetMosqueId ?? authCheck.value.mosqueId;
    if (!mosqueId) {
      return err(new NotFoundError("Masjid tidak ditemukan untuk akun ini."));
    }

    const ownershipCheck = assertMosqueOwnership(authCheck.value, mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    const answers = await this.repo.listByMosque(mosqueId);
    return ok({
      mosqueId,
      answers,
      progress: calculateActivityProgress(answers),
    });
  }
}
