import { err } from "@/core/base/Result";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { UserRole } from "@/libs/enums";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { DecideRegistrationAccountUseCase } from "@/modules/mosques/application/usecases/DecideRegistrationAccountUseCase";
import type { GetMosqueVersionDiffUseCase } from "@/modules/mosques/application/usecases/GetMosqueVersionDiffUseCase";
import type { ListMosquesAdminUseCase } from "@/modules/mosques/application/usecases/ListMosquesAdminUseCase";
import type { StartMosqueReviewUseCase } from "@/modules/mosques/application/usecases/StartMosqueReviewUseCase";
import type { SubmitAdminRecommendationUseCase } from "@/modules/mosques/application/usecases/SubmitAdminRecommendationUseCase";
import type { SuperAdminDecidePublicationUseCase } from "@/modules/mosques/application/usecases/SuperAdminDecidePublicationUseCase";
import type { SuperAdminDecideVerificationUseCase } from "@/modules/mosques/application/usecases/SuperAdminDecideVerificationUseCase";
import type { MosqueVerificationRepositoryPort } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type {
  DomainPublicationStatus,
  DomainVerificationStatus,
} from "@/modules/mosques/domain/types/MosqueTypes";
import {
  adminRecommendationSchema,
  decideRegistrationSchema,
  listRegistrationsQuerySchema,
  superAdminPublicationSchema,
  superAdminVerificationSchema,
} from "@/modules/mosques/infrastructure/validators/verification.validator";
import {
  type AuthenticatedActor,
  assertRole,
  resolveAdminDistrictScope,
} from "@/security/Permissions";

export class MosqueVerificationController {
  constructor(
    private readonly repo: MosqueVerificationRepositoryPort,
    private readonly listMosquesUseCase: ListMosquesAdminUseCase,
    private readonly startReviewUseCase: StartMosqueReviewUseCase,
    private readonly recommendUseCase: SubmitAdminRecommendationUseCase,
    private readonly approveUseCase: SuperAdminDecideVerificationUseCase,
    private readonly publicationUseCase: SuperAdminDecidePublicationUseCase,
    private readonly versionDiffUseCase: GetMosqueVersionDiffUseCase,
    private readonly decideRegistrationUseCase: DecideRegistrationAccountUseCase,
  ) {}

  async listMosques(request: Request, actor: AuthenticatedActor | null) {
    const url = new URL(request.url);
    const result = await this.listMosquesUseCase.execute(actor, {
      search: url.searchParams.get("search") || undefined,
      districtCode: url.searchParams.get("districtCode") || undefined,
      verificationStatus:
        (url.searchParams.get("verificationStatus") as DomainVerificationStatus) || undefined,
      publicationStatus:
        (url.searchParams.get("publicationStatus") as DomainPublicationStatus) || undefined,
    });
    return resultToHttpResponse(result, 200);
  }

  async startReview(request: Request, actor: AuthenticatedActor | null, mosqueId: string) {
    const result = await this.startReviewUseCase.execute(actor, mosqueId, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async recommend(request: Request, actor: AuthenticatedActor | null, mosqueId: string) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = adminRecommendationSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.recommendUseCase.execute(
      actor,
      { mosqueId, ...parsed.data },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, 200);
  }

  async approve(request: Request, actor: AuthenticatedActor | null, mosqueId: string) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = superAdminVerificationSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.approveUseCase.execute(
      actor,
      { mosqueId, ...parsed.data },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, 200);
  }

  async decidePublication(request: Request, actor: AuthenticatedActor | null, mosqueId: string) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = superAdminPublicationSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.publicationUseCase.execute(
      actor,
      { mosqueId, ...parsed.data },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, 200);
  }

  async history(actor: AuthenticatedActor | null, mosqueId: string) {
    const result = await this.versionDiffUseCase.execute(actor, mosqueId);
    return resultToHttpResponse(result, 200);
  }

  async listRegistrations(request: Request, actor: AuthenticatedActor | null) {
    const roleCheck = assertRole(actor, [UserRole.ADMIN_LTMNU, UserRole.SUPER_ADMIN]);
    if (!roleCheck.ok) {
      return resultToHttpResponse(roleCheck);
    }

    const scopeCheck = resolveAdminDistrictScope(
      roleCheck.value,
      "melihat daftar pendaftaran akun pengurus",
    );
    if (!scopeCheck.ok) {
      return resultToHttpResponse(scopeCheck);
    }

    const url = new URL(request.url);
    const parsed = listRegistrationsQuerySchema.safeParse({
      search: url.searchParams.get("search") || undefined,
      status: url.searchParams.get("status") || undefined,
      page: url.searchParams.get("page") || undefined,
      pageSize: url.searchParams.get("pageSize") || undefined,
    });
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.repo.listRegistrationsPaginated({
      ...parsed.data,
      districtCode: scopeCheck.value,
    });
    return resultToHttpResponse({ ok: true, value: result }, 200);
  }

  async decideRegistration(request: Request, actor: AuthenticatedActor | null) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = decideRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.decideRegistrationUseCase.execute(actor, parsed.data, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }
}
