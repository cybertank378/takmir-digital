import { err } from "@/core/base/Result";
import { NotFoundError } from "@/core/errors/DomainError";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { InitializeDefaultFacilitiesUseCase } from "@/modules/facilities/application/usecases/InitializeDefaultFacilitiesUseCase";
import type { ListFacilitiesUseCase } from "@/modules/facilities/application/usecases/ListFacilitiesUseCase";
import type { SoftDeleteFacilityUseCase } from "@/modules/facilities/application/usecases/SoftDeleteFacilityUseCase";
import type { UpsertFacilityUseCase } from "@/modules/facilities/application/usecases/UpsertFacilityUseCase";
import {
  facilityFiltersSchema,
  upsertFacilitySchema,
} from "@/modules/facilities/infrastructure/validators/facilities.validator";
import type { AuthenticatedActor } from "@/security/Permissions";

export class FacilitiesController {
  constructor(
    private readonly initDefaultsUseCase: InitializeDefaultFacilitiesUseCase,
    private readonly listUseCase: ListFacilitiesUseCase,
    private readonly upsertUseCase: UpsertFacilityUseCase,
    private readonly softDeleteUseCase: SoftDeleteFacilityUseCase,
  ) {}

  async list(request: Request, actor: AuthenticatedActor | null) {
    const url = new URL(request.url);
    const parsed = facilityFiltersSchema.safeParse({
      mosqueId: url.searchParams.get("mosqueId") || undefined,
      category: url.searchParams.get("category") || undefined,
      unit: url.searchParams.get("unit") || undefined,
      search: url.searchParams.get("search") || undefined,
    });

    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.listUseCase.execute(
      actor,
      {
        category: parsed.data.category,
        unit: parsed.data.unit,
        search: parsed.data.search,
      },
      parsed.data.mosqueId,
    );
    return resultToHttpResponse(result, 200);
  }

  async initializeDefaults(request: Request, actor: AuthenticatedActor | null) {
    const body: unknown = await request.json().catch(() => ({}));
    const mosqueId =
      typeof body === "object" &&
      body !== null &&
      "mosqueId" in body &&
      typeof body.mosqueId === "string"
        ? body.mosqueId
        : undefined;

    const result = await this.initDefaultsUseCase.execute(actor, mosqueId, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async upsert(request: Request, actor: AuthenticatedActor | null, facilityId?: string) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = upsertFacilitySchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const mosqueId = parsed.data.mosqueId ?? actor?.mosqueId;
    if (!mosqueId) {
      return resultToHttpResponse(err(new NotFoundError("Masjid tidak ditemukan untuk akun ini.")));
    }

    const result = await this.upsertUseCase.execute(
      actor,
      {
        ...parsed.data,
        id: facilityId,
        mosqueId,
      },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, facilityId ? 200 : 201);
  }

  async softDelete(request: Request, actor: AuthenticatedActor | null, facilityId: string) {
    const result = await this.softDeleteUseCase.execute(actor, facilityId, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }
}
