import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { ListBrandingRequestsUseCase } from "@/modules/branding-requests/application/usecases/ListBrandingRequestsUseCase";
import type { ProcessBrandingRequestUseCase } from "@/modules/branding-requests/application/usecases/ProcessBrandingRequestUseCase";
import type { SubmitBrandingRequestUseCase } from "@/modules/branding-requests/application/usecases/SubmitBrandingRequestUseCase";
import type { AuthenticatedActor } from "@/security/Permissions";

export class BrandingRequestService {
  constructor(
    private readonly listUseCase: ListBrandingRequestsUseCase,
    private readonly submitUseCase: SubmitBrandingRequestUseCase,
    private readonly processUseCase: ProcessBrandingRequestUseCase,
  ) {}

  list(actor: AuthenticatedActor | null, targetMosqueId?: string | null) {
    return this.listUseCase.execute(actor, targetMosqueId);
  }

  submit(
    actor: AuthenticatedActor | null,
    input: Parameters<SubmitBrandingRequestUseCase["execute"]>[1],
    meta: RequestMetadata,
  ) {
    return this.submitUseCase.execute(actor, input, meta);
  }

  process(
    actor: AuthenticatedActor | null,
    input: Parameters<ProcessBrandingRequestUseCase["execute"]>[1],
    meta: RequestMetadata,
  ) {
    return this.processUseCase.execute(actor, input, meta);
  }
}
