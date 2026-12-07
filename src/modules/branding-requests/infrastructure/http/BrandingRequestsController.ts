import { err } from "@/core/base/Result";
import { NotFoundError } from "@/core/errors/DomainError";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { ListBrandingRequestsUseCase } from "@/modules/branding-requests/application/usecases/ListBrandingRequestsUseCase";
import type { ProcessBrandingRequestUseCase } from "@/modules/branding-requests/application/usecases/ProcessBrandingRequestUseCase";
import type { SubmitBrandingRequestUseCase } from "@/modules/branding-requests/application/usecases/SubmitBrandingRequestUseCase";
import {
  processBrandingRequestSchema,
  submitBrandingRequestSchema,
} from "@/modules/branding-requests/infrastructure/validators/brandingRequests.validator";
import type { AuthenticatedActor } from "@/security/Permissions";

export class BrandingRequestsController {
  constructor(
    private readonly listUseCase: ListBrandingRequestsUseCase,
    private readonly submitUseCase: SubmitBrandingRequestUseCase,
    private readonly processUseCase: ProcessBrandingRequestUseCase,
  ) {}

  async list(request: Request, actor: AuthenticatedActor | null) {
    const url = new URL(request.url);
    const mosqueId = url.searchParams.get("mosqueId");
    const result = await this.listUseCase.execute(actor, mosqueId);
    return resultToHttpResponse(result, 200);
  }

  async submit(request: Request, actor: AuthenticatedActor | null) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = submitBrandingRequestSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const mosqueId = parsed.data.mosqueId ?? actor?.mosqueId;
    if (!mosqueId) {
      return resultToHttpResponse(err(new NotFoundError("Masjid tidak ditemukan untuk akun ini.")));
    }

    const result = await this.submitUseCase.execute(
      actor,
      {
        mosqueId,
        type: parsed.data.type,
        notes: parsed.data.notes,
      },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, 201);
  }

  async process(request: Request, actor: AuthenticatedActor | null, requestId: string) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = processBrandingRequestSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.processUseCase.execute(
      actor,
      {
        requestId,
        status: parsed.data.status,
        adminNotes: parsed.data.adminNotes,
      },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, 200);
  }
}
