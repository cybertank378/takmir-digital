import { err } from "@/core/base/Result";
import { NotFoundError } from "@/core/errors/DomainError";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { GetMosqueActivityAssessmentUseCase } from "@/modules/activities/application/usecases/GetMosqueActivityAssessmentUseCase";
import type { SaveActivitySectionUseCase } from "@/modules/activities/application/usecases/SaveActivitySectionUseCase";
import { saveActivitySectionSchema } from "@/modules/activities/infrastructure/validators/activities.validator";
import type { AuthenticatedActor } from "@/security/Permissions";

export class ActivitiesController {
  constructor(
    private readonly getAssessmentUseCase: GetMosqueActivityAssessmentUseCase,
    private readonly saveSectionUseCase: SaveActivitySectionUseCase,
  ) {}

  async getAssessment(request: Request, actor: AuthenticatedActor | null) {
    const url = new URL(request.url);
    const mosqueId = url.searchParams.get("mosqueId");
    const result = await this.getAssessmentUseCase.execute(actor, mosqueId);
    return resultToHttpResponse(result, 200);
  }

  async saveSection(request: Request, actor: AuthenticatedActor | null) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = saveActivitySectionSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const mosqueId = parsed.data.mosqueId ?? actor?.mosqueId;
    if (!mosqueId) {
      return resultToHttpResponse(err(new NotFoundError("Masjid tidak ditemukan untuk akun ini.")));
    }

    const result = await this.saveSectionUseCase.execute(
      actor,
      {
        mosqueId,
        sectionCode: parsed.data.sectionCode,
        answers: parsed.data.answers,
      },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, 200);
  }
}
