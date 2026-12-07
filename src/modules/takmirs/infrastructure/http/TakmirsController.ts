import { err } from "@/core/base/Result";
import { NotFoundError } from "@/core/errors/DomainError";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { AddTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/AddTakmirNuAmanahUseCase";
import type { DeleteTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/DeleteTakmirNuAmanahUseCase";
import type { ListTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/ListTakmirNuAmanahUseCase";
import type { ListTakmirsUseCase } from "@/modules/takmirs/application/usecases/ListTakmirsUseCase";
import type { SoftDeleteTakmirUseCase } from "@/modules/takmirs/application/usecases/SoftDeleteTakmirUseCase";
import type { ToggleTakmirStatusUseCase } from "@/modules/takmirs/application/usecases/ToggleTakmirStatusUseCase";
import type { UpsertTakmirUseCase } from "@/modules/takmirs/application/usecases/UpsertTakmirUseCase";
import {
  addNuAmanahSchema,
  upsertTakmirSchema,
} from "@/modules/takmirs/infrastructure/validators/takmirs.validator";
import type { AuthenticatedActor } from "@/security/Permissions";

export class TakmirsController {
  constructor(
    private readonly listUseCase: ListTakmirsUseCase,
    private readonly upsertUseCase: UpsertTakmirUseCase,
    private readonly toggleStatusUseCase: ToggleTakmirStatusUseCase,
    private readonly softDeleteUseCase: SoftDeleteTakmirUseCase,
    private readonly listAmanahUseCase: ListTakmirNuAmanahUseCase,
    private readonly addAmanahUseCase: AddTakmirNuAmanahUseCase,
    private readonly deleteAmanahUseCase: DeleteTakmirNuAmanahUseCase,
  ) {}

  async list(request: Request, actor: AuthenticatedActor | null) {
    const url = new URL(request.url);
    const mosqueId = url.searchParams.get("mosqueId");
    const result = await this.listUseCase.execute(actor, mosqueId);
    return resultToHttpResponse(result, 200);
  }

  async upsert(request: Request, actor: AuthenticatedActor | null, takmirId?: string) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = upsertTakmirSchema.safeParse(body);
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
        id: takmirId,
        mosqueId,
      },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, takmirId ? 200 : 201);
  }

  async toggleStatus(request: Request, actor: AuthenticatedActor | null, takmirId: string) {
    const result = await this.toggleStatusUseCase.execute(actor, takmirId, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async softDelete(request: Request, actor: AuthenticatedActor | null, takmirId: string) {
    const result = await this.softDeleteUseCase.execute(actor, takmirId, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async listAmanahs(request: Request, actor: AuthenticatedActor | null) {
    const url = new URL(request.url);
    const mosqueId = url.searchParams.get("mosqueId");
    const result = await this.listAmanahUseCase.execute(actor, mosqueId);
    return resultToHttpResponse(result, 200);
  }

  async addAmanah(request: Request, actor: AuthenticatedActor | null) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = addNuAmanahSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const mosqueId = parsed.data.mosqueId ?? actor?.mosqueId;
    if (!mosqueId) {
      return resultToHttpResponse(err(new NotFoundError("Masjid tidak ditemukan untuk akun ini.")));
    }

    const result = await this.addAmanahUseCase.execute(
      actor,
      {
        ...parsed.data,
        mosqueId,
      },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    return resultToHttpResponse(result, 201);
  }

  async deleteAmanah(request: Request, actor: AuthenticatedActor | null, amanahId: string) {
    const result = await this.deleteAmanahUseCase.execute(actor, amanahId, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }
}
