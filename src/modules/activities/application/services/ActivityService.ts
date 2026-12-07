import type { GetMosqueActivityAssessmentUseCase } from "@/modules/activities/application/usecases/GetMosqueActivityAssessmentUseCase";
import type { SaveActivitySectionUseCase } from "@/modules/activities/application/usecases/SaveActivitySectionUseCase";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { AuthenticatedActor } from "@/security/Permissions";

export class ActivityService {
  constructor(
    private readonly getAssessmentUseCase: GetMosqueActivityAssessmentUseCase,
    private readonly saveSectionUseCase: SaveActivitySectionUseCase,
  ) {}

  getAssessment(actor: AuthenticatedActor | null, targetMosqueId?: string | null) {
    return this.getAssessmentUseCase.execute(actor, targetMosqueId);
  }

  saveSection(
    actor: AuthenticatedActor | null,
    input: Parameters<SaveActivitySectionUseCase["execute"]>[1],
    meta: RequestMetadata,
  ) {
    return this.saveSectionUseCase.execute(actor, input, meta);
  }
}
